window.pixelBatch("9071-16bit",[
function(){
const toy_wooden_train_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(N * N);

  function c32(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }

  const K = c32("#251728");
  const RED = [c32("#701626"), c32("#ad2132"), c32("#de3d3d"), c32("#ff8070")];
  const BLUE = [c32("#153063"), c32("#21509e"), c32("#387ed6"), c32("#7dbbf5")];
  const YEL = [c32("#945a0c"), c32("#cc8c18"), c32("#f5be33"), c32("#ffe67d")];
  const WOOD = [c32("#6e4324"), c32("#a86e3b"), c32("#d69f62"), c32("#f0cc97")];
  const METAL = [c32("#3d445c"), c32("#7b85a3"), c32("#c4cee3"), c32("#ffffff")];
  const SMOKE = [c32("#a8a5c4"), c32("#d7d6eb"), c32("#f4f5ff"), c32("#ffffff")];
  const SHAD = c32("#524c6b");

  const PERIOD = 36;

  function px(b, x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    b[y * N + x] = c;
  }

  function rbox(x, y, w, h, ramp, rad) {
    const r = rad || 0;
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        // Chamfered wooden corner cut
        const cx = i < r ? r - i : (i > w - 1 - r ? i - (w - 1 - r) : 0);
        const cy = j < r ? r - j : (j > h - 1 - r ? j - (h - 1 - r) : 0);
        if (cx > 0 && cy > 0 && cx + cy > r + 0.4) continue;
        let c = ramp[2];
        if (j === 0 || i === 0) c = ramp[3];
        else if (j === h - 1 || i === w - 1) c = ramp[0];
        else if (j >= h - 3 || i >= w - 2) c = ramp[1];
        // Subtle painted wood sheen line
        if (j === 2 && i > 1 && i < w - 3) c = ramp[3];
        px(layer, x + i, y + j, c);
      }
    }
  }

  function merge(edge) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (layer[i]) continue;
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) {
          out[i] = edge;
        }
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (layer[i]) out[i] = layer[i];
    }
    layer.fill(0);
  }

  function drawWheel(cx, cy, r, ang) {
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > r * r) continue;
        const d = Math.sqrt(d2);
        let c;
        if (d > r - 1.2) {
          c = (dx + dy < -0.5) ? WOOD[3] : (dx + dy > 1.5 ? WOOD[0] : WOOD[1]);
        } else if (d < 1.8) {
          c = (dx < 0 && dy < 0) ? METAL[3] : METAL[1];
        } else {
          // Painted wheel rim with rotating wooden pin dots
          const a = Math.atan2(dy, dx) + ang;
          const spoke = Math.cos(a * 2) > 0.72;
          c = spoke ? YEL[3] : (dx + dy < 0 ? RED[2] : RED[1]);
        }
        px(layer, cx + dx, cy + dy, c);
      }
    }
    merge(K);
  }

  function drawSmokePuff(cx, cy, r) {
    if (r < 1.1) return;
    layer.fill(0);
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > r * r) continue;
        const nx = dx / r, ny = dy / r;
        const lit = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const idx = lit > 0.65 ? 3 : (lit > 0.3 ? 2 : (lit > -0.1 ? 1 : 0));
        px(layer, cx + dx, cy + dy, SMOKE[idx]);
      }
    }
    merge(SMOKE[0]);
  }

  function render(f) {
    out.fill(0);
    layer.fill(0);
    const t = (f / PERIOD) * Math.PI * 2;
    const chugA = Math.round(Math.sin(t * 2) * 0.9);
    const chugB = Math.round(Math.sin(t * 2 - 1.1) * 0.9);
    const spin = -t * 2; // spinning forward toward left

    // Tight opaque shadow strip under toy train wheels
    for (let y = 55; y <= 58; y++) {
      for (let x = 8; x <= 60; x++) {
        const u = (x - 34) / 26, v = (y - 56.5) / 1.8;
        if (u * u + v * v <= 1 && ((x + y) & 1) === 0) px(out, x, y, SHAD);
      }
    }

    // 1. Puffy round white smoke balls rising smoothly from yellow chimney
    for (let k = 0; k < 3; k++) {
      const p = ((f / PERIOD) + k / 3) % 1;
      const sx = 15.5 + p * 23 + Math.sin(p * 8) * 1.2;
      const sy = 25 - p * 17.5;
      const sr = Math.sin(p * Math.PI) * 5.2;
      drawSmokePuff(sx, sy, sr);
    }

    // 2. Round magnetic couplers linking locomotive and cargo wagon
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4) {
          px(layer, 36 + dx, 47 + chugA + dy, dy < 0 ? METAL[3] : (dy > 0 ? METAL[0] : METAL[1]));
          px(layer, 40 + dx, 47 + chugB + dy, dy < 0 ? METAL[3] : (dy > 0 ? METAL[0] : METAL[1]));
        }
      }
    }
    px(layer, 38, 47 + chugA, METAL[2]);
    px(layer, 39, 47 + chugB, METAL[2]);
    merge(K);

    // 3. Trailing cargo wagon (right): yellow flatbed + colorful wooden cargo blocks
    const wx = 41, wy = 39 + chugB;
    // Cargo blocks nested neatly inside flatbed
    rbox(wx + 2, wy - 6, 8, 7, BLUE, 1);
    rbox(wx + 11, wy - 4, 7, 5, RED, 1);
    // Warm wooden log cylinder peaking slightly above cargo
    for (let dx = 0; dx < 8; dx++) {
      px(layer, wx + 4 + dx, wy - 8, WOOD[3]);
      px(layer, wx + 4 + dx, wy - 7, WOOD[2]);
    }
    merge(K);
    // Flatbed yellow chassis with natural beechwood lower rail
    rbox(wx, wy, 20, 7, YEL, 1);
    rbox(wx - 1, wy + 7, 22, 4, WOOD, 1);
    merge(K);

    // 4. Locomotive (left): bright red boiler, tall yellow flared chimney, blue cab
    const lx = 8, ly = 34 + chugA;
    // Tall flared yellow chimney at boiler nose
    for (let j = 0; j < 11; j++) {
      const half = j < 3 ? 3.8 : 2.5;
      for (let dx = -half; dx <= half; dx += 0.5) {
        const c = dx < -1 ? YEL[3] : (dx > 1.2 ? YEL[0] : (j < 2 ? YEL[3] : YEL[2]));
        px(layer, lx + 7.5 + dx, ly - 10 + j, c);
      }
    }
    merge(K);

    // Front brass cowcatcher bumper & glowing headlamp nose
    rbox(lx - 1, ly + 11, 5, 5, YEL, 1);
    px(layer, lx - 1, ly + 3, METAL[2]);
    px(layer, lx - 1, ly + 4, (f % 18 < 9) ? YEL[3] : METAL[3]);
    px(layer, lx - 1, ly + 5, METAL[1]);
    // Rounded red cylindrical wooden boiler
    for (let j = 0; j < 13; j++) {
      for (let i = 0; i < 16; i++) {
        let c = RED[2];
        if (j <= 2) c = RED[3];
        else if (j >= 10) c = RED[0];
        else if (j >= 8) c = RED[1];
        if (i === 0) c = RED[0];
        // Brass boiler band stripes
        if (i === 4 || i === 11) c = j < 4 ? YEL[3] : (j > 9 ? YEL[0] : YEL[2]);
        px(layer, lx + i, ly + j, c);
      }
    }
    merge(K);

    // Vivid blue locomotive cab with arched wood-framed pane
    rbox(lx + 15, ly - 5, 13, 19, BLUE, 1);
    // Warm cream/wood recessed cab opening showing wooden steering handle hint
    for (let j = 0; j < 8; j++) {
      for (let i = 0; i < 7; i++) {
        if ((i === 0 || i === 6) && j === 0) continue;
        let c = (j < 2 || i === 0) ? WOOD[0] : (i === 6 || j === 7 ? WOOD[3] : WOOD[2]);
        if (i > 1 && i < 5 && j > 1 && j < 6) c = (j < 4) ? METAL[3] : WOOD[1];
        px(layer, lx + 18 + i, ly - 1 + j, c);
      }
    }
    merge(K);

    // Sloping bright red wooden cab roof overhang
    rbox(lx + 13, ly - 8, 17, 4, RED, 1);
    merge(K);

    // Warm beechwood running board base chassis
    rbox(lx - 1, ly + 12, 29, 4, WOOD, 1);
    merge(K);

    // 5. Four spinning chunky wooden wheels with red hubs & rotating pins
    drawWheel(lx + 6, 51 + chugA, 4.4, spin);
    drawWheel(lx + 21, 51 + chugA, 4.9, spin);
    drawWheel(wx + 5, 51 + chugB, 4.4, spin);
    drawWheel(wx + 15, 51 + chugB, 4.4, spin);

    // Crisp metal side-rod connecting locomotive wheels
    const rx = Math.cos(spin) * 1.6;
    const ry = Math.sin(spin) * 1.6;
    const x0 = Math.round(lx + 6 + rx), y0 = Math.round(51 + chugA + ry);
    const x1 = Math.round(lx + 21 + rx), y1 = Math.round(51 + chugA + ry);
    for (let i = 0; i <= 15; i++) {
      const mx = Math.round(x0 + (x1 - x0) * i / 15);
      const my = Math.round(y0 + (y1 - y0) * i / 15);
      px(out, mx, my, METAL[3]);
      px(out, mx, my + 1, K);
    }

    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    return canvas;
  };
})();
return toy_wooden_train_16bit;
},
function(){
const toy_spinning_top_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(N * N);

  function c32(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }

  const K = c32("#251728");
  const RED = [c32("#781626"), c32("#b82233"), c32("#ea4246"), c32("#ff8a7a")];
  const YEL = [c32("#99620b"), c32("#d99c18"), c32("#fad238"), c32("#fff194")];
  const BLUE = [c32("#14336e"), c32("#225cb3"), c32("#3b8ee8"), c32("#8accff")];
  const WOOD = [c32("#6b3f1e"), c32("#a86f38"), c32("#d9a262"), c32("#f5cf9a")];
  const TIP = [c32("#3d435c"), c32("#7d87a8"), c32("#d4dceb"), c32("#ffffff")];
  const SH1 = c32("#4f4966");
  const WHIRL = c32("#fff5c9");
  const STRIPES = [RED, YEL, BLUE];

  const PERIOD = 24;

  function px(b, x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    b[y * N + x] = c;
  }

  function commit(edge) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (layer[i]) continue;
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) {
          out[i] = edge;
        }
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (layer[i]) out[i] = layer[i];
    }
    layer.fill(0);
  }

  function render(f) {
    out.fill(0);
    layer.fill(0);
    const t = (f / PERIOD) * Math.PI * 2;
    const tilt = Math.sin(t) * 0.14;
    const swayX = Math.cos(t) * 1.4;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const spin = t * 2;

    const pivX = 34 + swayX;
    const pivY = 58; // bottom pivot tip touching ground level

    // Tight opaque shadow ellipse directly beneath spinning tip
    for (let y = 57; y <= 62; y++) {
      for (let x = 20; x <= 48; x++) {
        const u = (x - 34) / 13, v = (y - 59.5) / 2.6;
        if (u * u + v * v <= 1 && ((x + y) & 1) === 0) px(out, x, y, SH1);
      }
    }

    // Transform local coordinates (lu, lv where lv=0 is pivot tip, negative goes up)
    const toWorld = (lu, lv) => [pivX + lu * ca - lv * sa, pivY + lu * sa + lv * ca];
    const rx = 21.5;
    const ry = 8.4;
    const bodyMidY = -28;

    // 1. Lower conical painted belly + metal spinning peg tip
    for (let lv = -28; lv <= 0; lv += 0.45) {
      let half;
      let isTip = lv > -7.5;
      if (isTip) {
        half = 0.9 + ((-lv) / 7.5) * 2.5;
      } else {
        const u = (-lv - 7.5) / 20.5;
        half = 3.4 + Math.pow(u, 0.72) * (rx - 3.4);
      }
      for (let lu = -half; lu <= half; lu += 0.45) {
        const nx = lu / Math.max(0.5, half);
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx));
        const lit = 0.22 + 0.80 * Math.max(0, -0.50 * nx + 0.72 * nz);
        let c;
        if (isTip) {
          c = TIP[Math.max(0, Math.min(3, Math.floor(lit * 4)))];
        } else {
          // Horizontal vivid red/yellow/blue lacquer bands wrapping around belly
          const bandY = Math.floor((-lv - 7.5) / 4.2);
          const colIdx = ((bandY % 3) + 3) % 3;
          const ramp = STRIPES[colIdx];
          // Add subtle vertical rotating stripe sweep on lower cone
          const theta = Math.atan2(nx, nz) + spin;
          const swirl = (Math.sin(theta * 3) > 0.72 && colIdx === 1) ? 3 : 0;
          const li = Math.max(0, Math.min(3, Math.floor(lit * 4) + (swirl ? 1 : 0)));
          c = ramp[li];
          // Crisp dark lacquer groove between bands
          if (Math.abs(((-lv - 7.5) % 4.2)) < 0.35) c = ramp[0];
          // Wood collar right next to tip
          if (lv > -10.2) c = WOOD[Math.max(0, Math.min(3, Math.floor(lit * 4)))];
        }
        const [wx, wy] = toWorld(lu, lv);
        px(layer, wx, wy, c);
      }
    }

    // 2. Rounded upper rim & circular spinning face with vivid red/yellow/blue spirals
    for (let v = -ry - 1; v <= ry + 1; v += 0.45) {
      for (let u = -rx - 1; u <= rx + 1; u += 0.45) {
        const nu = u / rx;
        const nv = v / ry;
        const d2 = nu * nu + nv * nv;
        if (d2 > 1) continue;
        const r = Math.sqrt(d2);
        const lit = 0.28 + 0.74 * Math.max(0, -0.45 * nu - 0.55 * nv + 0.65);

        let c;
        if (r > 0.85) {
          // Outer lacquer rim ring with bright bevel gleam
          const rimLit = -nu * 0.5 - nv * 0.6;
          c = rimLit > 0.25 ? RED[3] : (rimLit < -0.25 ? RED[0] : RED[2]);
        } else if (r < 0.24) {
          c = WOOD[Math.max(0, Math.min(3, Math.floor(lit * 4)))];
        } else {
          // Classic spinning pinwheel + concentric red/yellow/blue rings
          const theta = Math.atan2(nv, nu) - spin + r * 3.1;
          const sector = (Math.floor(((theta % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) / (Math.PI * 2 / 6))) % 3;
          const ramp = STRIPES[sector];
          const li = Math.max(0, Math.min(3, Math.floor(lit * 4)));
          c = ramp[li];
          // Crisp ring band dividing inner and outer top zones
          if (Math.abs(r - 0.58) < 0.055) c = YEL[3];
        }
        // Glossy specular sheen arc on top-left curve
        if (nu < -0.15 && nv < -0.15 && r > 0.40 && r < 0.72 && ((Math.round(u + v) & 1) === 0)) {
          c = TIP[3];
        }
        const [wx, wy] = toWorld(u, bodyMidY + v);
        px(layer, wx, wy, c);
      }
    }

    // 3. Turned natural wooden spindle handle knob on top center
    for (let lv = -49; lv <= -28; lv += 0.45) {
      const p = (-lv - 28) / 21; // 0 at base, 1 at top
      let r = 3.2;
      if (p < 0.25) r = 3.9 - p * 3.2;
      else if (p < 0.75) r = 3.1 + Math.sin(((p - 0.25) / 0.5) * Math.PI) * 1.3;
      else r = 3.1 * Math.sqrt(Math.max(0, 1 - Math.pow((p - 0.75) / 0.25, 2)));
      for (let lu = -r; lu <= r; lu += 0.45) {
        const nx = lu / Math.max(0.5, r);
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx));
        const lit = 0.25 + 0.78 * Math.max(0, -0.50 * nx + 0.70 * nz + (p > 0.75 ? 0.2 : 0));
        let c = WOOD[Math.max(0, Math.min(3, Math.floor(lit * 4)))];
        if (p > 0.65 && p < 0.74) c = RED[2]; // painted red collar stripe on knob
        const [wx, wy] = toWorld(lu, lv);
        px(layer, wx, wy, c);
      }
    }

    commit(K);

    // Kinetic crisp spinning whirl arcs orbiting top waist
    const p1 = (f % 12) / 12;
    const p2 = ((f + 6) % 12) / 12;
    for (let k = 0; k < 5; k++) {
      const a1 = -0.3 + p1 * 0.6 + k * 0.14;
      const a2 = Math.PI - 0.3 + p2 * 0.6 + k * 0.14;
      px(out, 34 + Math.cos(a1) * 26.5, 34 + Math.sin(a1) * 8, k < 3 ? WHIRL : BLUE[3]);
      px(out, 34 + Math.cos(a2) * 26.5, 36 + Math.sin(a2) * 8, k < 3 ? WHIRL : YEL[3]);
    }

    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    return canvas;
  };
})();
return toy_spinning_top_16bit;
},
function(){
const toy_plush_rabbit_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const lay = new Uint32Array(N * N);

  function hex(s) {
    const v = parseInt(s.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }

  const K = hex("#251728");
  const WHITE = [hex("#b8a8bd"), hex("#dccedb"), hex("#f5ecf0"), hex("#ffffff")];
  const PINK = [hex("#9e4665"), hex("#cc6d8c"), hex("#f29cb8"), hex("#ffd4e2")];
  const BLUE = [hex("#16407a"), hex("#2468ba"), hex("#4da0f0"), hex("#a6dcff")];
  const NOSE = hex("#d95979");
  const BLUSH = hex("#f7a1b4");
  const PURE = hex("#ffffff");
  const SPARK = hex("#d9f2ff");

  const PERIOD = 48;

  function px(b, x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    b[y * N + x] = c;
  }

  function commit(edge) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) {
          out[i] = edge;
        }
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (lay[i]) out[i] = lay[i];
    }
    lay.fill(0);
  }

  function furBall(cx, cy, rx, ry, ramp, tuft) {
    const pad = Math.max(rx, ry) + 2;
    for (let dy = -Math.ceil(pad); dy <= Math.ceil(pad); dy++) {
      for (let dx = -Math.ceil(pad); dx <= Math.ceil(pad); dx++) {
        const ang = Math.atan2(dy / ry, dx / rx);
        const mod = tuft ? Math.sin(ang * 8 + tuft) * 0.05 : 0;
        const u = dx / (rx * (1 + mod)), v = dy / (ry * (1 + mod));
        const d2 = u * u + v * v;
        if (d2 > 1) continue;
        const nz = Math.sqrt(1 - d2);
        const lit = 0.22 + 0.85 * Math.max(0, -0.42 * u - 0.52 * v + 0.72 * nz);
        px(lay, cx + dx, cy + dy, ramp[Math.max(0, Math.min(3, Math.floor(lit * 4)))]);
      }
    }
  }

  // Long floppy droopy bunny ear curving gracefully down from head crown
  function drawFloppyEar(ax, ay, side, swing) {
    const len = 29;
    for (let s = 0; s <= len; s += 0.5) {
      const u = s / len;
      const curve = Math.sin(u * Math.PI * 0.85) * 4.5 + u * swing * 4.2;
      const cx = ax + side * (2.6 + u * 8.2 + curve * 0.45);
      const cy = ay + u * 25.0 + Math.abs(swing) * 0.5 * u;
      // Plush floppy taper: narrower root, plump drooping tip
      const r = 2.8 + Math.sin(Math.pow(u, 0.78) * Math.PI) * 3.1;
      for (let w = -r; w <= r; w += 0.5) {
        const nw = w / r;
        const isInner = u > 0.2 && u < 0.88 && Math.abs(nw + side * 0.15) < 0.52;
        const lit = 0.25 + 0.78 * Math.max(0, -nw * 0.55 + (1 - u) * 0.35 + 0.25);
        const ramp = isInner ? PINK : PINK;
        let idx = Math.max(0, Math.min(3, Math.floor(lit * 4)));
        if (isInner) idx = Math.min(3, idx + 1);
        else if (Math.abs(nw) > 0.65 && idx > 0) idx -= 1;
        px(lay, cx + w, cy, ramp[idx]);
      }
    }
    commit(K);
  }

  function render(f) {
    out.fill(0);
    lay.fill(0);
    const t = (f / PERIOD) * Math.PI * 2;
    const bob = Math.round(Math.sin(t * 2) * 0.9);
    const earL = Math.sin(t * 2) * 0.95;
    const earR = Math.sin(t * 2 - 0.9) * 0.95;
    const tailWig = Math.sin(t * 4) * 1.1;
    const blink = f >= 32 && f <= 34;

    // 1. Fluffy round snowy-white cotton tail peeking out on right side!
    furBall(49 + tailWig, 49 + bob, 6.2, 6.0, WHITE, 1.5);
    commit(K);

    // 2. Back ear slightly behind right side of head
    drawFloppyEar(42, 16 + bob, 1, earR);

    // 3. Cute plump sitting body & soft chest tuft
    furBall(33, 46 + bob, 13.0, 11.8, WHITE, 0.7);
    furBall(31, 45 + bob, 7.2, 6.0, [WHITE[1], WHITE[2], WHITE[3], WHITE[3]], 0);
    commit(K);

    // 4. Stubby little sitting paws with pink pads facing forward-left
    furBall(24, 55 + bob, 5.2, 4.4, WHITE, 0.2);
    furBall(23, 56 + bob, 2.5, 1.8, PINK, 0);
    commit(K);
    furBall(40, 55 + bob, 5.8, 4.6, WHITE, 0.5);
    furBall(39.5, 56 + bob, 2.8, 2.0, PINK, 0);
    commit(K);

    // Cute tiny front arm paws tucked against tummy
    furBall(24, 43 + bob, 3.6, 5.2, WHITE, 0);
    commit(K);
    furBall(39, 43 + bob, 3.6, 5.2, WHITE, 0);
    commit(K);

    // 5. Adorable rounded head with fluffy cheeks
    furBall(31, 26 + bob, 13.8, 12.2, WHITE, 2.1);

    // Rosy round blush spots
    for (const bx of [22, 39]) {
      px(lay, bx, 29 + bob, BLUSH);
      px(lay, bx + 1, 29 + bob, BLUSH);
      px(lay, bx, 30 + bob, BLUSH);
    }

    // Sweet button eyes with twin pure white specular glints
    for (const ex of [25, 36]) {
      const ey = 25 + bob;
      if (blink) {
        px(lay, ex - 1, ey + 1, K);
        px(lay, ex, ey + 2, K);
        px(lay, ex + 1, ey + 1, K);
      } else {
        for (let dy = -1; dy <= 2; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if ((dx === -1 || dx === 1) && (dy === -1 || dy === 2)) continue;
            px(lay, ex + dx, ey + dy, K);
          }
        }
        px(lay, ex - 1, ey, PURE);
        px(lay, ex + 1, ey + 1, PINK[3]);
      }
    }

    // Tiny pink triangle nose & cute bunny mouth
    px(lay, 30, 28 + bob, NOSE);
    px(lay, 31, 28 + bob, NOSE);
    px(lay, 30.5, 29 + bob, NOSE);
    px(lay, 29, 30 + bob, K);
    px(lay, 30, 31 + bob, K);
    px(lay, 31, 30 + bob, K);
    px(lay, 32, 31 + bob, K);
    px(lay, 33, 30 + bob, K);
    commit(K);

    // 6. Front floppy pale-pink ear draped adorably along left cheek
    drawFloppyEar(21, 16 + bob, -1, earL);

    // 7. Small sky-blue satin ribbon bow centered neatly at collar neck
    const rx = 31, ry = 37 + bob;
    furBall(rx - 3.6, ry, 3.2, 2.3, BLUE, 0);
    furBall(rx + 3.6, ry, 3.2, 2.3, BLUE, 0);
    px(lay, rx - 2.6, ry, BLUE[0]);
    px(lay, rx + 2.6, ry, BLUE[0]);
    // Cute short dangling ribbon ends
    px(lay, rx - 2, ry + 2.5, BLUE[2]);
    px(lay, rx - 2.5, ry + 3.5, BLUE[3]);
    px(lay, rx + 2, ry + 2.5, BLUE[1]);
    px(lay, rx + 2.5, ry + 3.5, BLUE[2]);
    furBall(rx, ry, 1.9, 2.0, BLUE, 0);
    commit(K);

    // Tiny soft sparkle beside the sky-blue ribbon
    if (f > 10 && f < 22) {
      px(out, 11, 22 + bob, PURE);
      px(out, 10, 22 + bob, SPARK);
      px(out, 12, 22 + bob, SPARK);
      px(out, 11, 21 + bob, SPARK);
      px(out, 11, 23 + bob, SPARK);
    }

    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    return canvas;
  };
})();
return toy_plush_rabbit_16bit;
},
function(){
const toy_toy_robot_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const lay = new Uint32Array(N * N);

  function to32(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }

  const K = to32("#251728");
  const BLUE = [to32("#13264d"), to32("#1d4585"), to32("#3070c2"), to32("#66adf2"), to32("#bfe4ff")];
  const STEEL = [to32("#3c435c"), to32("#6b7694"), to32("#abb6cf"), to32("#e1e8f7"), to32("#ffffff")];
  const RED = [to32("#781424"), to32("#c42336"), to32("#f54a4f"), to32("#ff9c94")];
  const YEL = [to32("#8f5b0c"), to32("#db9b14"), to32("#ffe03d"), to32("#fffad1")];
  const BRASS = [to32("#6b4410"), to32("#b5781b"), to32("#e8b83c"), to32("#ffea94")];
  const GREEN = to32("#30d67b");
  const CREAM = to32("#f5f0dc");

  const PERIOD = 32;

  function px(b, x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    b[y * N + x] = c;
  }

  function merge(edge) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) {
          out[i] = edge;
        }
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (lay[i]) out[i] = lay[i];
    }
    lay.fill(0);
  }

  function tinBox(x, y, w, h, ramp, rad) {
    const r = rad || 0;
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const cx = i < r ? r - i : (i > w - 1 - r ? i - (w - 1 - r) : 0);
        const cy = j < r ? r - j : (j > h - 1 - r ? j - (h - 1 - r) : 0);
        if (cx > 0 && cy > 0 && cx + cy > r + 0.4) continue;
        let c = ramp[2];
        if (j === 0 || i === 0) c = ramp[3];
        if (j === 1 && i === 1) c = ramp[4];
        if (j === h - 1 || i === w - 1) c = ramp[0];
        else if (j >= h - 3 || i >= w - 2) c = ramp[1];
        // Diagonal glossy tin-plate sheen band
        const diag = i + j * 0.9;
        if (diag > w * 0.32 && diag < w * 0.46 && i > 1 && i < w - 2 && j > 1 && j < h - 2) {
          c = ramp[3];
        }
        px(lay, x + i, y + j, c);
      }
    }
  }

  function sphere(cx, cy, r, ramp) {
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > r * r) continue;
        const nx = dx / r, ny = dy / r;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const lit = 0.2 + 0.85 * Math.max(0, -0.45 * nx - 0.55 * ny + 0.7 * nz);
        px(lay, cx + dx, cy + dy, ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(lit * ramp.length)))]);
      }
    }
  }

  function drawArm(sx, sy, swing, side) {
    // Accordion-ribbed retro flexible tin arm with C-clamp claw hand
    const len = 14;
    const dx = side * 3.5;
    const dy = swing * 4.2 + 8;
    const endX = sx + dx * 0.9;
    const endY = sy + dy;
    const steps = 16;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = sx + (endX - sx) * t;
      const cy = sy + (endY - sy) * t;
      const rib = (i % 3 === 0) ? 2.5 : 1.9;
      for (let k = -rib; k <= rib; k += 0.5) {
        const c = k < -0.6 ? STEEL[3] : (k > 0.8 ? STEEL[0] : (i % 3 === 0 ? STEEL[2] : STEEL[1]));
        px(lay, cx + k, cy, c);
      }
    }
    // Red shoulder rivet hub
    sphere(sx, sy, 2.7, RED);
    // C-shaped steel claw pincer hand
    const hx = Math.round(endX), hy = Math.round(endY + 3);
    for (let dy2 = -2; dy2 <= 3; dy2++) {
      for (let dx2 = -2; dx2 <= 2; dx2++) {
        if (dy2 > 0 && Math.abs(dx2) < 1) continue; // open claw notch
        const d = Math.hypot(dx2, dy2);
        if (d > 2.8) continue;
        px(lay, hx + dx2, hy + dy2, dx2 < 0 ? STEEL[3] : STEEL[1]);
      }
    }
    merge(K);
  }

  function render(f) {
    out.fill(0);
    lay.fill(0);
    const t = (f / PERIOD) * Math.PI * 2;
    const stride = Math.sin(t * 2); // 2 brisk steps per loop
    const bob = Math.round(Math.abs(stride) * -1.8);
    const glow = 0.5 + 0.5 * Math.sin(t * 4);
    const stepL = Math.max(0, stride) * 3.5;
    const stepR = Math.max(0, -stride) * 3.5;

    // 1. Turning brass wind-up key peeking from torso right-back
    const keyR = Math.abs(Math.cos(t * 2)) * 3.6 + 1.2;
    for (let dx = 0; dx < 5; dx++) px(lay, 46 + dx, 41 + bob, BRASS[2]);
    for (let dy = -Math.ceil(keyR); dy <= Math.ceil(keyR); dy++) {
      px(lay, 51, 41 + bob + dy, dy < 0 ? BRASS[3] : BRASS[1]);
      px(lay, 52, 41 + bob + dy, dy < 0 ? BRASS[2] : BRASS[0]);
      if (Math.abs(dy) > keyR - 1.4) {
        px(lay, 53, 41 + bob + dy, BRASS[2]);
      }
    }
    merge(K);

    // 2. Chunky marching tin legs & red-trimmed boxy shoes
    for (const [lx, lift] of [[24, stepL], [35, stepR]]) {
      const ly = Math.round(48 + bob - lift);
      // Ribbed steel leg piston
      for (let j = 0; j < 7; j++) {
        for (let i = 0; i < 6; i++) {
          px(lay, lx + i, ly + j, (j % 2 === 0) ? (i < 2 ? STEEL[3] : STEEL[1]) : STEEL[0]);
        }
      }
      merge(K);
      // Heavy retro rectangular foot block
      tinBox(lx - 2, ly + 5, 10, 6, BLUE, 1);
      // Bright red front toe stripe
      for (let i = 0; i < 8; i++) px(lay, lx - 1 + i, ly + 8, i < 3 ? RED[2] : RED[1]);
      merge(K);
    }

    // 3. Back-swinging arm behind torso edge vs front-swinging
    const armL = stride;
    const armR = -stride;
    if (armL < 0) drawArm(19, 34 + bob, armL, -1);
    else drawArm(47, 34 + bob, armR, 1);

    // 4. Square metallic blue chest body with corner rivets & dial meter
    tinBox(20, 31 + bob, 26, 20, BLUE, 2);
    // Corner tin rivets
    for (const [rx, ry] of [[22, 33], [43, 33], [22, 48], [43, 48]]) {
      px(lay, rx, ry + bob, STEEL[3]);
    }
    // Round brass chest meter gauge with ticking red needle
    const mx = 33, my = 40 + bob;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 6.2) continue;
        if (d > 4.6) {
          px(lay, mx + dx, my + dy, (dx + dy < 0) ? BRASS[3] : (dx + dy > 2 ? BRASS[0] : BRASS[2]));
        } else {
          px(lay, mx + dx, my + dy, dy < -2 ? STEEL[3] : CREAM);
        }
      }
    }
    // Ticking meter scale & swinging needle
    px(lay, mx - 3, my - 2, STEEL[1]);
    px(lay, mx, my - 3, STEEL[1]);
    px(lay, mx + 3, my - 2, RED[1]);
    const na = -Math.PI * 0.5 + Math.sin(t * 2) * 0.85;
    for (let s = 0; s <= 4; s++) {
      px(lay, mx + Math.cos(na) * s, my + 1 + Math.sin(na) * s, RED[2]);
    }
    px(lay, mx, my + 1, K);
    // Twin retro indicator buttons beside gauge
    px(lay, 24, 39 + bob, glow > 0.5 ? GREEN : STEEL[1]);
    px(lay, 24, 41 + bob, RED[2]);
    px(lay, 42, 39 + bob, YEL[2]);
    px(lay, 42, 41 + bob, glow <= 0.5 ? GREEN : STEEL[1]);
    merge(K);

    // Steel neck collar
    tinBox(28, 28 + bob, 10, 4, STEEL, 0);
    merge(K);

    // 5. Red domed ear-bolts & tall glowing antenna
    sphere(19, 21 + bob, 2.8, RED);
    sphere(47, 21 + bob, 2.8, RED);
    merge(K);

    // Antenna rod & pulsing red beacon tip
    for (let j = 0; j < 7; j++) {
      px(lay, 32, 9 + bob + j, STEEL[3]);
      px(lay, 33, 9 + bob + j, STEEL[1]);
    }
    const tipRamp = glow > 0.65 ? [RED[1], RED[2], YEL[2], YEL[3]] : RED;
    sphere(32.5, 8 + bob, 3.2, tipRamp);
    merge(K);

    // 6. Square retro blue robot head with glowing yellow round eyes
    tinBox(20, 14 + bob, 26, 15, BLUE, 2);
    // Glowing yellow round eyes inside dark recessed sockets
    for (const ex of [27, 39]) {
      const ey = 20 + bob;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 3.4) continue;
          if (d > 2.4) px(lay, ex + dx, ey + dy, K);
          else if (d < 1.2 && dx <= 0 && dy <= 0) px(lay, ex + dx, ey + dy, YEL[3]);
          else px(lay, ex + dx, ey + dy, glow > 0.5 ? YEL[2] : YEL[1]);
        }
      }
    }
    // Slotted metallic silver speaker mouth grille
    for (let i = 0; i < 12; i++) {
      px(lay, 27 + i, 25 + bob, (i % 2 === 0) ? K : STEEL[3]);
      px(lay, 27 + i, 26 + bob, (i % 2 === 0) ? STEEL[0] : STEEL[2]);
    }
    merge(K);

    // 7. Forward-swinging arm in front
    if (armL >= 0) drawArm(19, 34 + bob, armL, -1);
    else drawArm(47, 34 + bob, armR, 1);

    // Bright antenna flash star at peak pulse
    if (glow > 0.78) {
      const sy = 8 + bob;
      px(out, 27, sy, YEL[3]);
      px(out, 28, sy, YEL[2]);
      px(out, 37, sy, YEL[2]);
      px(out, 38, sy, YEL[3]);
      px(out, 33, sy - 4, YEL[3]);
      px(out, 33, sy - 5, RED[3]);
    }

    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    return canvas;
  };
})();
return toy_toy_robot_16bit;
},
function(){
const toy_kaleidoscope_tube_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const lay = new Uint32Array(N * N);

  function c32(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }

  const K = c32("#251728");
  const BLUE = [c32("#10224d"), c32("#1b3f82"), c32("#2d66bd"), c32("#5a9de8"), c32("#9fd0ff")];
  const GOLD = [c32("#6b4010"), c32("#b57618"), c32("#ebbc38"), c32("#fff09c")];
  const WHITE = c32("#ffffff");
  const GLASS = [c32("#1d1936"), c32("#f24464"), c32("#ffcf38"), c32("#38d97c"), c32("#40a4ff"), c32("#b868ff")];

  const PERIOD = 36;

  function px(b, x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    b[y * N + x] = c;
  }

  function merge(edge) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) {
          out[i] = edge;
        }
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (lay[i]) out[i] = lay[i];
    }
    lay.fill(0);
  }

  function render(f) {
    out.fill(0);
    lay.fill(0);
    const t = (f / PERIOD) * Math.PI * 2;
    const roll = t; // tube rotates smoothly around its cylinder axis

    // Diagonal kaleidoscope tube from bottom-left (eyepiece) to upper-right (colorful gem chamber)
    const ang = -Math.PI * 0.24;
    const ux = Math.cos(ang), uy = Math.sin(ang);
    const vx = -uy, vy = ux;
    const cx0 = 33, cy0 = 35;
    const halfLen = 21.5;

    // 1. Blue & gold star-wrapped cylindrical paper barrel
    for (let s = -halfLen; s <= halfLen; s += 0.45) {
      const u = (s + halfLen) / (halfLen * 2); // 0 = bottom-left eyepiece, 1 = top-right gem rim
      const r = 8.4 + u * 3.8; // slight perspective flare toward open gem aperture
      const isCollar = u < 0.14 || u > 0.87;
      const isTrim = (u > 0.14 && u < 0.20) || (u > 0.81 && u < 0.87);
      for (let w = -r; w <= r; w += 0.45) {
        const nw = w / r;
        const nz = Math.sqrt(Math.max(0, 1 - nw * nw));
        const lit = 0.20 + 0.84 * Math.max(0, -0.58 * nw + 0.68 * nz + 0.08 * u);
        let c;
        if (isCollar) {
          c = GOLD[Math.max(0, Math.min(3, Math.floor(lit * 4)))];
        } else if (isTrim) {
          c = nw < 0 ? GOLD[3] : GOLD[1];
        } else {
          // Wrap-around cylinder angle scrolling as tube twists
          const phi = Math.atan2(nw, nz) + roll;
          const wrapV = ((phi / (Math.PI * 2)) * 3.0 + 30) % 1;
          const wrapU = ((u - 0.2) * 3.6 + 10) % 1;
          // Crisp diamond/4-point golden stars tiled spirally around paper wrap
          const du = wrapU - 0.5;
          const dv = wrapV - 0.5;
          const man = Math.abs(du) + Math.abs(dv);
          const starCross = (Math.abs(du) < 0.09 && Math.abs(dv) < 0.30) || (Math.abs(dv) < 0.09 && Math.abs(du) < 0.30);
          const isStar = man < 0.18 || starCross;
          const isDot = Math.hypot((wrapU + 0.5) % 1 - 0.5, (wrapV + 0.5) % 1 - 0.5) < 0.07;
          if (isStar || isDot) {
            c = lit > 0.68 ? GOLD[3] : (lit > 0.38 ? GOLD[2] : GOLD[1]);
          } else {
            c = BLUE[Math.max(0, Math.min(4, Math.floor(lit * 4.5)))];
          }
        }
        px(lay, cx0 + ux * s + vx * w, cy0 + uy * s + vy * w, c);
      }
    }

    // 2. Dark brass eyepiece rim cap on bottom-left end
    const ex = cx0 - ux * halfLen;
    const ey = cy0 - uy * halfLen;
    for (let v = -8.6; v <= 8.6; v += 0.5) {
      for (let u = -4.2; u <= 4.2; u += 0.5) {
        const d2 = (u / 4.2) * (u / 4.2) + (v / 8.6) * (v / 8.6);
        if (d2 > 1) continue;
        if (d2 < 0.48) px(lay, ex + ux * u + vx * v, ey + uy * u + vy * v, GLASS[0]);
        else px(lay, ex + ux * u + vx * v, ey + uy * u + vy * v, v < 0 ? GOLD[2] : GOLD[0]);
      }
    }
    merge(K);

    // 3. Open circular upper-right chamber overflowing with 6-fold colorful kaleidoscope shards!
    const ax = cx0 + ux * (halfLen + 0.5);
    const ay = cy0 + uy * (halfLen + 0.5);
    const rx = 8.4, ry = 12.2;
    for (let v = -ry - 0.5; v <= ry + 0.5; v += 0.45) {
      for (let u = -rx - 0.5; u <= rx + 0.5; u += 0.45) {
        const nu = u / rx, nv = v / ry;
        const d2 = nu * nu + nv * nv;
        if (d2 > 1.0) continue;
        const r = Math.sqrt(d2);
        let c;
        if (r > 0.80) {
          // Gleaming beveled brass bezel ring framing the gem chamber
          c = (nv < -0.15) ? GOLD[3] : (nv > 0.35 ? GOLD[0] : GOLD[2]);
        } else {
          // True rotating 6-fold symmetric kaleidoscope mandala crystal pattern
          const theta = Math.atan2(nv, nu) - roll * 1.0;
          const seg = ((theta / (Math.PI / 3)) + 12) % 1;
          const sym = Math.abs(seg - 0.5) * 2; // 0..1 mirror symmetry inside each wedge
          const pulse = 0.5 + 0.5 * Math.sin(t * 2 + r * 4);
          if (r < 0.16) {
            c = WHITE;
          } else if (r < 0.42 + pulse * 0.08) {
            c = sym < 0.45 ? GLASS[2] : (sym < 0.78 ? GLASS[1] : GLASS[5]);
          } else if (r < 0.65) {
            c = sym < 0.38 ? GLASS[4] : (sym < 0.72 ? GLASS[3] : GLASS[2]);
          } else {
            c = sym < 0.5 ? GLASS[5] : GLASS[1];
          }
          // Dark crisp crystal mirror facet divider lines
          if (Math.abs(sym - 0.5) < 0.045 || Math.abs(r - 0.44) < 0.03) c = GLASS[0];
        }
        px(lay, ax + ux * u + vx * v, ay + uy * u + vy * v, c);
      }
    }
    merge(K);

    // 4. Twinkling colorful crystal light flecks spilling gracefully out of the open rim
    const specks = [
      [57, 13, GLASS[1], 0],
      [60, 21, GLASS[2], 9],
      [54, 9, GLASS[4], 18],
      [61, 29, GLASS[3], 27]
    ];
    for (const [sx, sy, col, phase] of specks) {
      const m = (f + phase) % PERIOD;
      const dx = Math.round(Math.cos(t + phase) * 1.2);
      const dy = Math.round(Math.sin(t + phase) * 1.2);
      if (m < 14) {
        px(out, sx + dx, sy + dy, WHITE);
        px(out, sx + dx - 1, sy + dy, col);
        px(out, sx + dx + 1, sy + dy, col);
        px(out, sx + dx, sy + dy - 1, col);
        px(out, sx + dx, sy + dy + 1, col);
      } else if (m < 22) {
        px(out, sx + dx, sy + dy, col);
      }
    }

    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    return canvas;
  };
})();
return toy_kaleidoscope_tube_16bit;
},
function(){
const play_dice_pair_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const lay = new Uint32Array(N * N);

  function c32(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }

  const K = c32("#251728");
  const TOP = [c32("#e4e8f5"), c32("#f6f8ff"), c32("#ffffff")];
  const LEFT = [c32("#bcc3db"), c32("#dce1f2"), c32("#edf0fa")];
  const RIGHT = [c32("#8b92ad"), c32("#abb3cf"), c32("#c4cbe0")];
  const RED_D = c32("#99182c");
  const RED_M = c32("#e02b3b");
  const RED_H = c32("#ff7878");
  const BLK_D = c32("#1d1626");
  const BLK_H = c32("#4e4661");
  const SHAD = c32("#524c6b");
  const SPARK = c32("#fff3b0");

  const PERIOD = 48;

  // Classic die pip coordinate layouts in normalized [-1..1] face space
  const PIPS = {
    1: [[0, 0]],
    2: [[-0.5, -0.5], [0.5, 0.5]],
    3: [[-0.52, -0.52], [0, 0], [0.52, 0.52]],
    4: [[-0.48, -0.48], [0.48, -0.48], [-0.48, 0.48], [0.48, 0.48]],
    5: [[-0.5, -0.5], [0.5, -0.5], [0, 0], [-0.5, 0.5], [0.5, 0.5]],
    6: [[-0.48, -0.55], [0.48, -0.55], [-0.48, 0], [0.48, 0], [-0.48, 0.55], [0.48, 0.55]]
  };

  function px(b, x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    b[y * N + x] = c;
  }

  function merge(edge) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) {
          out[i] = edge;
        }
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (lay[i]) out[i] = lay[i];
    }
    lay.fill(0);
  }

  // Bilinear face mapper with rounded corner clipping & recessed pip dimples
  function drawFace(p00, p10, p11, p01, ramp, faceNum, sheenPos) {
    const steps = 42;
    for (let j = 0; j <= steps; j++) {
      const v = j / steps;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        // Soft rounded die corner bevel
        const cu = Math.max(0, Math.abs(u - 0.5) - 0.36);
        const cv = Math.max(0, Math.abs(v - 0.5) - 0.36);
        if (cu * cu + cv * cv > 0.022) continue;

        const x = (1 - u) * (1 - v) * p00[0] + u * (1 - v) * p10[0] + u * v * p11[0] + (1 - u) * v * p01[0];
        const y = (1 - u) * (1 - v) * p00[1] + u * (1 - v) * p10[1] + u * v * p11[1] + (1 - u) * v * p01[1];

        const edge = u < 0.08 || v < 0.08 || u > 0.92 || v > 0.92;
        let c = edge ? (u < 0.1 || v < 0.1 ? ramp[2] : ramp[0]) : ramp[1];
        if (Math.abs((u + v) - sheenPos) < 0.11) c = ramp[2];

        // Pip dots
        const pts = PIPS[faceNum] || [];
        const pipR = faceNum === 1 ? 0.31 : 0.165;
        for (const [pu, pv] of pts) {
          const du = (u * 2 - 1) - pu;
          const dv = (v * 2 - 1) - pv;
          const d = Math.hypot(du, dv);
          if (d < pipR) {
            if (faceNum === 1) {
              c = d < pipR * 0.45 && du < 0 && dv < 0 ? RED_H : (du + dv < 0.06 ? RED_M : RED_D);
            } else {
              c = (du + dv > 0.10) ? BLK_H : BLK_D;
            }
            break;
          }
        }
        px(lay, x, y, c);
      }
    }
  }

  function drawDie(cx, cy, s, rot, topNum, leftNum, rightNum, sheenPos) {
    lay.fill(0);
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const tr = (lx, ly) => [cx + lx * ca - ly * sa, cy + lx * sa + ly * ca];

    // Isometric cube vertices
    const rx = s * 0.94, ry = s * 0.52, h = s * 0.98;
    const T = tr(0, -ry * 1.9);
    const R = tr(rx, -ry * 0.9);
    const C = tr(0, ry * 0.1);
    const L = tr(-rx, -ry * 0.9);
    const LB = tr(-rx, -ry * 0.9 + h);
    const CB = tr(0, ry * 0.1 + h);
    const RB = tr(rx, -ry * 0.9 + h);

    // Draw three crisp rounded faces
    drawFace(L, C, CB, LB, LEFT, leftNum, sheenPos);
    drawFace(C, R, RB, CB, RIGHT, rightNum, sheenPos - 0.3);
    drawFace(T, R, C, L, TOP, topNum, sheenPos + 0.1);

    // Soft bright corner bevel dots on center top ridge
    const pC = tr(0, ry * 0.1);
    px(lay, pC[0], pC[1], TOP[2]);
    merge(K);
  }

  function render(f) {
    out.fill(0);

    // Two crisp roll beats: 0..14 settle (1 & 6), 14..24 hop, 24..38 settle (5 & 1), 38..48 hop back
    let liftA = 0, rotA = -0.10, setA = [1, 2, 3];
    let liftB = 0, rotB = 0.14, setB = [6, 2, 4];
    let sheen = -1;

    if (f < 14) {
      sheen = f / 10;
    } else if (f < 24) {
      const p = (f - 14) / 10;
      liftA = Math.sin(p * Math.PI) * 14;
      liftB = Math.sin(Math.min(1, p * 1.1) * Math.PI) * 12;
      rotA = -0.10 + p * Math.PI * 0.5;
      rotB = 0.14 - p * Math.PI * 0.45;
      if (p < 0.33) { setA = [2, 3, 6]; setB = [4, 5, 1]; }
      else if (p < 0.66) { setA = [3, 1, 5]; setB = [2, 4, 6]; }
      else { setA = [5, 1, 3]; setB = [1, 3, 2]; }
    } else if (f < 38) {
      setA = [5, 1, 3];
      setB = [1, 3, 2];
      sheen = (f - 24) / 10;
    } else {
      const p = (f - 38) / 10;
      liftA = Math.sin(p * Math.PI) * 13;
      liftB = Math.sin(p * Math.PI) * 15;
      rotA = -0.10 - (1 - p) * Math.PI * 0.45;
      rotB = 0.14 + (1 - p) * Math.PI * 0.5;
      if (p < 0.33) { setA = [4, 2, 1]; setB = [3, 6, 5]; }
      else if (p < 0.66) { setA = [6, 4, 2]; setB = [5, 1, 4]; }
      else { setA = [1, 2, 3]; setB = [6, 2, 4]; }
    }

    // Contact shadows shrinking as each die hops upward
    const shadow = (cx, cy, r) => {
      const rr = Math.max(4, Math.round(r));
      for (let y = cy - 3; y <= cy + 3; y++) {
        for (let x = cx - rr; x <= cx + rr; x++) {
          const u = (x - cx) / rr, v = (y - cy) / 3;
          if (u * u + v * v <= 1 && ((x + y) & 1) === 0) px(out, x, y, SHAD);
        }
      }
    };
    shadow(45, 48, 12.5 - liftB * 0.45);
    shadow(22, 54, 13.0 - liftA * 0.45);

    // Back-right die first, then front-left die
    drawDie(46, 36 - liftB, 12.6, rotB, setB[0], setB[1], setB[2], sheen);
    drawDie(22, 43 - liftA, 13.0, rotA, setA[0], setA[1], setA[2], sheen - 0.15);

    // Tiny glossy twinkle sparkle on the red "1" die during pause moments
    if (f >= 4 && f <= 9) {
      px(out, 11, 28, TOP[2]);
      px(out, 10, 28, SPARK);
      px(out, 12, 28, SPARK);
      px(out, 11, 27, SPARK);
      px(out, 11, 29, SPARK);
    } else if (f >= 28 && f <= 33) {
      px(out, 55, 22, TOP[2]);
      px(out, 54, 22, SPARK);
      px(out, 56, 22, SPARK);
      px(out, 55, 21, SPARK);
      px(out, 55, 23, SPARK);
    }

    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    return canvas;
  };
})();
return play_dice_pair_16bit;
},
function(){
const play_dice_cup_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const lay = new Uint32Array(N * N);

  function hex(s) {
    const v = parseInt(s.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }

  const K = hex("#251728");
  const LEATH = [hex("#381810"), hex("#5c2818"), hex("#8c4426"), hex("#ba683b"), hex("#e39b66")];
  const FELT = [hex("#0e2b1d"), hex("#184f35"), hex("#277850")];
  const BRASS = [hex("#6b4210"), hex("#b57b1b"), hex("#edbf3b"), hex("#fff09c")];
  const STITCH = hex("#f0c48e");
  const D_TOP = [hex("#e0e5f2"), hex("#ffffff")];
  const D_L = [hex("#b8c0d9"), hex("#d8def0")];
  const D_R = [hex("#8890ab"), hex("#adb5cf")];
  const RED_P = hex("#de2838");
  const BLK_P = hex("#1d1626");
  const SHAD = hex("#524c6b");
  const PUFF = hex("#ebe8f7");

  const PERIOD = 36;

  const PIPS = {
    1: [[0, 0]],
    2: [[-0.5, -0.5], [0.5, 0.5]],
    3: [[-0.5, -0.5], [0, 0], [0.5, 0.5]],
    4: [[-0.48, -0.48], [0.48, -0.48], [-0.48, 0.48], [0.48, 0.48]],
    5: [[-0.5, -0.5], [0.5, -0.5], [0, 0], [-0.5, 0.5], [0.5, 0.5]]
  };

  function px(b, x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    b[y * N + x] = c;
  }

  function merge(edge) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) {
          out[i] = edge;
        }
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (lay[i]) out[i] = lay[i];
    }
    lay.fill(0);
  }

  function drawMiniDie(cx, cy, s, rot, nTop, nL, nR) {
    lay.fill(0);
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const tr = (lx, ly) => [cx + lx * ca - ly * sa, cy + lx * sa + ly * ca];
    const rx = s * 0.92, ry = s * 0.50, h = s * 0.98;
    const T = tr(0, -ry * 1.9), R = tr(rx, -ry * 0.9), C = tr(0, ry * 0.1), L = tr(-rx, -ry * 0.9);
    const LB = tr(-rx, -ry * 0.9 + h), CB = tr(0, ry * 0.1 + h), RB = tr(rx, -ry * 0.9 + h);

    const face = (a, b, c, d, cols, num) => {
      const steps = 26;
      for (let j = 0; j <= steps; j++) {
        const v = j / steps;
        for (let i = 0; i <= steps; i++) {
          const u = i / steps;
          const x = (1 - u) * (1 - v) * a[0] + u * (1 - v) * b[0] + u * v * c[0] + (1 - u) * v * d[0];
          const y = (1 - u) * (1 - v) * a[1] + u * (1 - v) * b[1] + u * v * c[1] + (1 - u) * v * d[1];
          let col = (u < 0.1 || v < 0.1) ? cols[1] : cols[0];
          const pts = PIPS[num] || [];
          const pr = num === 1 ? 0.33 : 0.20;
          for (const [pu, pv] of pts) {
            if (Math.hypot((u * 2 - 1) - pu, (v * 2 - 1) - pv) < pr) {
              col = num === 1 ? RED_P : BLK_P;
              break;
            }
          }
          px(lay, x, y, col);
        }
      }
    };
    face(L, C, CB, LB, D_L, nL);
    face(C, R, RB, CB, D_R, nR);
    face(T, R, C, L, D_TOP, nTop);
    merge(K);
  }

  function drawCup(cx, cy, tilt) {
    lay.fill(0);
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const toW = (u, v) => [cx + u * ca - v * sa, cy + u * sa + v * ca];

    // Tapered leather barrel (u = axis from closed base -15 to open mouth +14)
    for (let u = -16; u <= 14; u += 0.45) {
      const p = (u + 16) / 30; // 0 = base, 1 = mouth lip
      const half = 9.0 + p * 4.4 + (p > 0.86 ? 1.4 : 0);
      const isBand = (p > 0.24 && p < 0.32) || (p > 0.72 && p < 0.80);
      const isRim = p > 0.86;
      const isStitch = Math.abs(p - 0.15) < 0.03 || Math.abs(p - 0.83) < 0.03;
      for (let v = -half; v <= half; v += 0.45) {
        const nv = v / half;
        const nz = Math.sqrt(Math.max(0, 1 - nv * nv));
        const lit = 0.2 + 0.85 * Math.max(0, -0.52 * nv + 0.70 * nz);
        let c;
        if (isBand) {
          c = BRASS[Math.max(0, Math.min(3, Math.floor(lit * 4)))];
        } else if (isStitch && Math.round(v + 20) % 3 === 0) {
          c = STITCH;
        } else if (isRim) {
          c = LEATH[Math.max(0, Math.min(4, Math.floor(lit * 4.8)))];
        } else {
          // Subtle leather grain speckle
          const speck = ((Math.round(u * 2) * 13 + Math.round(v * 3) * 7) & 7) === 0 ? -1 : 0;
          c = LEATH[Math.max(0, Math.min(4, Math.floor(lit * 4.5) + speck))];
        }
        const [wx, wy] = toW(u, v);
        px(lay, wx, wy, c);
      }
    }

    // Closed stitched leather base cap on upper-left end
    for (let v = -9; v <= 9; v += 0.5) {
      for (let u = -3.2; u <= 0.5; u += 0.5) {
        const d2 = ((u + 1.2) / 2.2) ** 2 + (v / 9) ** 2;
        if (d2 > 1) continue;
        const [wx, wy] = toW(-16 + u, v);
        px(lay, wx, wy, v < -1 ? LEATH[3] : LEATH[1]);
      }
    }

    // Open mouth showing deep emerald green felt interior!
    for (let v = -14.2; v <= 14.2; v += 0.45) {
      for (let u = -5.4; u <= 5.4; u += 0.45) {
        const d2 = (u / 5.4) ** 2 + (v / 14.2) ** 2;
        if (d2 > 1) continue;
        const [wx, wy] = toW(14 + u, v);
        if (d2 > 0.72) {
          px(lay, wx, wy, v < 0 ? LEATH[4] : LEATH[1]);
        } else {
          px(lay, wx, wy, d2 > 0.45 ? FELT[2] : (u < 0 ? FELT[0] : FELT[1]));
        }
      }
    }
    merge(K);
  }

  function render(f) {
    out.fill(0);
    // Shake-and-pour rhythm: cup rattles briskly, flicks forward, two dice tumble out & bounce!
    const t = (f / PERIOD) * Math.PI * 2;
    let cupTilt = 0.55;
    let cupX = 22, cupY = 25;
    let d1x, d1y, d1r, d1f, d2x, d2y, d2r, d2f;
    let dust = 0;

    if (f < 8) {
      const sh = Math.sin(f * Math.PI * 0.75);
      cupTilt = 0.42 + sh * 0.18;
      cupX = 21 + sh * 1.6;
      cupY = 26 - Math.abs(sh) * 1.5;
      // Dice emerging eagerly near mouth
      d1x = 34; d1y = 33 + sh * 1.2; d1r = -0.25; d1f = [1, 2, 3];
      d2x = 42; d2y = 42; d2r = 0.25; d2f = [5, 1, 2];
    } else if (f < 22) {
      const p = (f - 8) / 14;
      cupTilt = 0.72 - Math.sin(p * Math.PI) * 0.22;
      cupX = 23 + Math.sin(p * Math.PI) * 1.5;
      cupY = 25;
      // First die shoots out, arcs high, and bounces at bottom-right
      const a1 = Math.sin(p * Math.PI);
      d1x = 31 + p * 22;
      d1y = 33 + p * 18 - a1 * 12;
      d1r = -0.3 + p * Math.PI * 1.1;
      d1f = p < 0.4 ? [2, 3, 5] : (p < 0.75 ? [4, 1, 2] : [1, 2, 4]);
      // Second die follows slightly lower on brisk tumbling arc
      const a2 = Math.abs(Math.sin(p * Math.PI * 1.5));
      d2x = 30 + p * 13;
      d2y = 36 + p * 20 - a2 * 8;
      d2r = 0.2 - p * Math.PI * 0.9;
      d2f = p < 0.5 ? [3, 5, 1] : [5, 2, 3];
      if (p > 0.72 && p < 0.92) dust = 1;
    } else {
      const p = (f - 22) / 14;
      cupTilt = 0.55 + Math.sin(p * Math.PI * 2) * 0.08;
      cupX = 22;
      cupY = 25 + Math.sin(p * Math.PI) * 0.8;
      // Settled bounce then playful return sweep into next shake
      const hop = Math.sin(p * Math.PI);
      d1x = 53 - p * 19;
      d1y = 51 - p * 18 - hop * 9;
      d1r = 0.1 + p * 0.4;
      d1f = [1, 2, 4];
      d2x = 43 - p * 1;
      d2y = 56 - p * 14 - hop * 6;
      d2r = -0.2 + p * 0.45;
      d2f = [5, 1, 2];
    }

    // Tight opaque shadow patches grounded directly beneath bouncing dice
    for (let y = 55; y <= 59; y++) {
      for (let x = 35; x <= 57; x++) {
        const u = (x - 46) / 11, v = (y - 57) / 2.2;
        if (u * u + v * v <= 1 && ((x + y) & 1) === 0) px(out, x, y, SHAD);
      }
    }

    drawCup(cupX, cupY, cupTilt);
    drawMiniDie(d1x, d1y, 7.2, d1r, d1f[0], d1f[1], d1f[2]);
    drawMiniDie(d2x, d2y, 7.4, d2r, d2f[0], d2f[1], d2f[2]);

    // Tiny tumbling kinetic puff dots on dice bounce
    if (dust) {
      px(out, 57, 56, PUFF);
      px(out, 58, 55, PUFF);
      px(out, 36, 58, PUFF);
    }

    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    return canvas;
  };
})();
return play_dice_cup_16bit;
},
function(){
const play_chess_board_mini_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const lay = new Uint32Array(N * N);

  function c32(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }

  const K = c32("#251728");
  const FRAME_D = c32("#361a12");
  const FRAME_M = c32("#5e311d");
  const FRAME_H = c32("#8c5230");
  const SQ_D1 = c32("#6b391e");
  const SQ_D2 = c32("#8a4e2c");
  const SQ_L1 = c32("#d9c298");
  const SQ_L2 = c32("#f2e5c7");
  const BRASS = c32("#e6b83e");
  const GOLD_GLOW = c32("#ffe875");
  const WHITE_P = [c32("#9ba3bd"), c32("#cfd5e8"), c32("#edf0fa"), c32("#ffffff")];
  const BLACK_P = [c32("#181624"), c32("#2e2a42"), c32("#524c70"), c32("#9c95bd")];
  const SHAD = c32("#4f3829");

  const PERIOD = 48;

  // Isometric 4x4 board projection anchored nicely in lower-center
  const OX = 34, OY = 32;
  const SX = 5.9, SY = 3.0;
  function boardPt(u, v) {
    // u,v in [0..4] across board grid
    return [OX + (u - v) * SX, OY + (u + v) * SY];
  }

  function px(b, x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    b[y * N + x] = c;
  }

  function poly(b, pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) {
      if (p[1] < lo) lo = p[1];
      if (p[1] > hi) hi = p[1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], q = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (q[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (q[0] - a[0]) / (q[1] - a[1]));
        }
      }
      xs.sort((a, q) => a - q);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(b, x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function merge(edge) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) {
          out[i] = edge;
        }
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (lay[i]) out[i] = lay[i];
    }
    lay.fill(0);
  }

  function drawBoard(glowSquare) {
    lay.fill(0);
    const pad = 0.36;
    const fT = boardPt(-pad, -pad);
    const fR = boardPt(4 + pad, -pad);
    const fB = boardPt(4 + pad, 4 + pad);
    const fL = boardPt(-pad, 4 + pad);
    const slab = 6;

    // Thick walnut wooden board base slab
    poly(lay, [fL, fB, [fB[0], fB[1] + slab], [fL[0], fL[1] + slab]], FRAME_M);
    poly(lay, [fB, fR, [fR[0], fR[1] + slab], [fB[0], fB[1] + slab]], FRAME_D);
    poly(lay, [fT, fR, fB, fL], FRAME_H);
    // Tiny brass corner brackets
    for (const [cx, cy] of [fT, fR, fB, fL]) {
      px(lay, cx, cy, BRASS);
      px(lay, cx, cy + 1, BRASS);
    }

    // Crisp 4x4 brown & cream checkered tiles
    for (let v = 0; v < 4; v++) {
      for (let u = 0; u < 4; u++) {
        const isDark = ((u + v) & 1) === 1;
        const p0 = boardPt(u, v);
        const p1 = boardPt(u + 1, v);
        const p2 = boardPt(u + 1, v + 1);
        const p3 = boardPt(u, v + 1);
        const isGlow = glowSquare && glowSquare[0] === u && glowSquare[1] === v;
        poly(lay, [p0, p1, p2, p3], (x, y) => {
          if (isGlow) {
            // Luminous gold highlight border on stepped-onto square!
            const near = Math.abs(x - (p0[0] + p2[0]) / 2) > 4.2 || Math.abs(y - (p0[1] + p2[1]) / 2) > 2.0;
            if (near) return GOLD_GLOW;
          }
          if (isDark) return ((x + y) & 1) ? SQ_D1 : SQ_D2;
          return ((x + y) & 1) ? SQ_L1 : SQ_L2;
        });
      }
    }
    merge(K);
  }

  // Sculpted Staunton-style chess King & Pawn
  function drawLathe(cx, by, profile, ramp, hasCross) {
    lay.fill(0);
    // Turned wooden/ivory body
    for (let dy = 0; dy < profile.length; dy++) {
      const r = profile[dy];
      const y = by - dy;
      for (let dx = -r; dx <= r; dx += 0.5) {
        const nx = dx / Math.max(0.5, r);
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx));
        const lit = 0.16 + 0.88 * Math.max(0, -0.52 * nx + 0.72 * nz);
        const idx = Math.max(0, Math.min(3, Math.floor(lit * 4)));
        px(lay, cx + dx, y, ramp[idx]);
      }
    }
    // Iconic cross finial atop King
    if (hasCross) {
      const ty = by - profile.length;
      px(lay, cx, ty, ramp[2]);
      px(lay, cx, ty - 1, ramp[3]);
      px(lay, cx, ty - 2, ramp[3]);
      px(lay, cx, ty - 3, ramp[3]);
      px(lay, cx - 1, ty - 2, ramp[3]);
      px(lay, cx + 1, ty - 2, ramp[2]);
      px(lay, cx - 2, ty - 2, ramp[2]);
      px(lay, cx + 2, ty - 2, ramp[1]);
    }
    merge(K);
  }

  const KING_PROF = [4.6, 4.9, 4.6, 3.6, 2.8, 2.5, 2.3, 2.2, 2.1, 2.2, 2.6, 3.8, 3.2, 2.5, 3.1, 3.5, 3.6, 2.8, 1.8];
  const PAWN_PROF = [3.8, 4.0, 3.5, 2.5, 2.0, 1.8, 2.6, 2.2, 1.4, 2.3, 2.8, 2.9, 2.6, 1.8];

  function render(f) {
    out.fill(0);

    // White pawn glides smoothly forward 1 square, shines brightly, holds, glides back!
    let step = 0;
    let hop = 0;
    let glowSq = null;
    let twinkle = 0;
    if (f >= 6 && f < 16) {
      const p = (f - 6) / 10;
      step = p * p * (3 - 2 * p);
      hop = Math.sin(p * Math.PI) * 3.8;
    } else if (f >= 16 && f < 34) {
      step = 1;
      glowSq = [2, 2];
      if (f >= 17 && f <= 26) twinkle = 1;
    } else if (f >= 34 && f < 44) {
      const p = (f - 34) / 10;
      step = 1 - (p * p * (3 - 2 * p));
      hop = Math.sin(p * Math.PI) * 3.4;
    }

    drawBoard(glowSq);

    // Compute piece board coordinates & painter depth sort (ascending u+v)
    const wpU = 1.5 + step * 1.0;
    const wpV = 2.5;
    const pieces = [
      { u: 2.5, v: 0.5, prof: KING_PROF, ramp: BLACK_P, cross: true, lift: 0 },
      { u: 3.5, v: 2.5, prof: PAWN_PROF, ramp: BLACK_P, cross: false, lift: 0 },
      { u: 0.5, v: 3.5, prof: KING_PROF, ramp: WHITE_P, cross: true, lift: 0 },
      { u: wpU, v: wpV, prof: PAWN_PROF, ramp: WHITE_P, cross: false, lift: hop }
    ];
    pieces.sort((a, b) => (a.u + a.v) - (b.u + b.v));

    for (const pc of pieces) {
      const [bx, by] = boardPt(pc.u, pc.v);
      // Tiny grounded shadow directly on board square
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.abs(dx) < 3 - pc.lift * 0.25) px(out, bx + dx, by + 1, SHAD);
      }
      drawLathe(bx, by - pc.lift, pc.prof, pc.ramp, pc.cross);
    }

    // Crisp golden star sparkle crowning the advancing white pawn!
    if (twinkle) {
      const [px0, py0] = boardPt(wpU, wpV);
      const sx = Math.round(px0);
      const sy = Math.round(py0 - 18);
      const r = [1, 2, 3, 3, 2, 2, 1, 1, 0, 0][f - 17];
      px(out, sx, sy, WHITE_P[3]);
      for (let k = 1; k <= r; k++) {
        px(out, sx - k, sy, k === r ? GOLD_GLOW : WHITE_P[3]);
        px(out, sx + k, sy, k === r ? GOLD_GLOW : WHITE_P[3]);
        px(out, sx, sy - k, k === r ? GOLD_GLOW : WHITE_P[3]);
        px(out, sx, sy + k, k === r ? GOLD_GLOW : WHITE_P[3]);
      }
    }

    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    return canvas;
  };
})();
return play_chess_board_mini_16bit;
},
function(){
const play_go_stones_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const lay = new Uint32Array(N * N);

  function to32(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }

  const K = to32("#251728");
  const WOOD = [to32("#3b1c12"), to32("#66321b"), to32("#994f26"), to32("#c7783e"), to32("#e6a868"), to32("#fae0b2")];
  const BLK = [to32("#0f0d17"), to32("#242133"), to32("#3e3a54"), to32("#6e6a8f"), to32("#b8b6d9"), to32("#ffffff")];
  const WHT = [to32("#9396ad"), to32("#bcc0d6"), to32("#e0e3f2"), to32("#f5f7ff"), to32("#ffffff")];
  const SHAD = to32("#4f4966");
  const GLINT = to32("#fffce0");

  const PERIOD = 48;

  function px(b, x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    b[y * N + x] = c;
  }

  function merge(edge) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) {
          out[i] = edge;
        }
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (lay[i]) out[i] = lay[i];
    }
    lay.fill(0);
  }

  // Glossy lacquered chestnut wood Go bowl (goke) with subtle wood-grain arcs
  function drawBowl(cx, cy, sheen) {
    lay.fill(0);
    const rx = 17.5, ry = 14.2;
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        // Sculpted slightly flat-bottomed Japanese goke silhouette
        const flatten = dy > 6 ? 1.0 + (dy - 6) * 0.04 : 1.0;
        const u = dx / (rx / flatten);
        const v = dy / ry;
        if (u * u + v * v > 1.0) continue;
        const nz = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        // Flowing wood grain contour rings
        const grain = Math.sin(v * 14 + Math.cos(u * 4.5) * 1.4) * 0.10;
        const lit = 0.16 + 0.84 * Math.max(0, -0.46 * u - 0.50 * v + 0.72 * nz) + grain;
        let idx = Math.max(0, Math.min(5, Math.floor(lit * 5.6)));
        // Smooth travelling glossy lacquer sheen reflection
        const sw = (u + v * 0.4) - sheen;
        if (Math.abs(sw) < 0.12 && v < 0.55) idx = Math.min(5, idx + 1);
        if (Math.hypot(u + 0.48, v + 0.30) < 0.18) idx = 5;
        px(lay, cx + dx, cy + dy, WOOD[idx]);
      }
    }

    // Open upper mouth rim showing mounded shiny black stones peeking inside!
    const mouthY = cy - 9.2;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        const u = dx / 12.2, v = dy / 5.4;
        if (u * u + v * v > 1) continue;
        if (u * u + v * v > 0.68) {
          // Polished rounded wood lip
          px(lay, cx + dx, mouthY + dy, (v < 0 && u < 0.3) ? WOOD[5] : (v > 0.4 ? WOOD[1] : WOOD[3]));
        } else {
          // Dark interior packed with glossy slate stones
          const st = Math.sin(dx * 0.85) * Math.cos(dy * 1.15);
          px(lay, cx + dx, mouthY + dy, st > 0.62 ? BLK[3] : (st > 0.15 ? BLK[1] : BLK[0]));
        }
      }
    }
    merge(K);

    // Fitted rounded wooden lid resting slightly ajar behind bowl top-right
    lay.fill(0);
    const lx = cx + 6, ly = cy - 15.5;
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        const u = dx / 11.8, v = dy / 4.2;
        if (u * u + v * v > 1) continue;
        const lit = 0.28 + 0.72 * Math.max(0, -0.45 * u - 0.65 * v + 0.6);
        let idx = Math.max(1, Math.min(5, Math.floor(lit * 5.2)));
        if (Math.abs(u + v * 0.4 - sheen) < 0.16) idx = 5;
        px(lay, lx + dx, ly + dy, WOOD[idx]);
      }
    }
    // Small turned wooden knob on lid center
    for (let dy = -2; dy <= 1; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx / 9 + dy * dy / 4 <= 1) px(lay, lx + dx, ly - 3 + dy, dx < 0 ? WOOD[5] : WOOD[2]);
      }
    }
    merge(K);
  }

  // Glossy convex biconvex Go stone (slate black OR clamshell white)
  function drawStone(cx, cy, isWhite, sheenDist) {
    lay.fill(0);
    const rx = 6.2, ry = 4.6;
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const u = dx / rx, v = dy / ry;
        const d2 = u * u + v * v;
        if (d2 > 1.0) continue;
        const nz = Math.sqrt(1 - d2);
        const lit = 0.18 + 0.85 * Math.max(0, -0.45 * u - 0.55 * v + 0.70 * nz);
        let col;
        if (isWhite) {
          let i = Math.max(0, Math.min(4, Math.floor(lit * 4.5)));
          // Subtle clamshell fine stripe shimmer
          if (((Math.round(dx * 0.8 + dy * 1.2) & 3) === 0) && i > 1 && i < 4) i -= 1;
          col = WHT[i];
        } else {
          let i = Math.max(0, Math.min(4, Math.floor(lit * 4.2)));
          col = BLK[i];
        }
        // Crisp glossy curved light spot & passing sheen wave
        if (Math.hypot(u + 0.36, v + 0.34) < 0.28) {
          col = isWhite ? WHT[4] : BLK[5];
        } else if (Math.abs(sheenDist) < 0.18 && v < 0.25) {
          col = isWhite ? WHT[4] : BLK[4];
        }
        px(lay, cx + dx, cy + dy, col);
      }
    }
    merge(K);
  }

  function render(f) {
    out.fill(0);
    const p = f / PERIOD;
    const sheen = -1.6 + p * 3.4;

    // Ground contact shadows under bowl & stones
    for (let y = 41; y <= 57; y++) {
      for (let x = 8; x <= 60; x++) {
        const bSh = ((x - 24) / 18) ** 2 + ((y - 46) / 6) ** 2 <= 1;
        const sSh = ((x - 44) / 16) ** 2 + ((y - 52) / 5.5) ** 2 <= 1;
        if ((bSh || sSh) && ((x + y) & 1) === 0) px(out, x, y, SHAD);
      }
    }

    // 1. Handsome glossy chestnut wood goke bowl
    drawBowl(24, 34, sheen * 0.7);

    // 2. Three glossy jet-black slate Go stones (distinct & countable!)
    const blacks = [
      [41, 36],
      [53, 39],
      [43, 45]
    ];
    for (let k = 0; k < blacks.length; k++) {
      const [sx, sy] = blacks[k];
      drawStone(sx, sy, false, sheen - (k * 0.22 + 0.15));
    }

    // 3. Three glossy clamshell white Go stones arranged cleanly beside/front
    const whites = [
      [55, 48],
      [42, 54],
      [28, 53]
    ];
    for (let k = 0; k < whites.length; k++) {
      const [sx, sy] = whites[k];
      drawStone(sx, sy, true, sheen - (k * 0.22 + 0.45));
    }

    // Travelling glossy diamond star twinkles hopping sequentially across wood & stones
    const sparks = [
      [15, 29, 4],
      [39, 34, 13],
      [51, 37, 20],
      [53, 46, 28],
      [40, 52, 35],
      [26, 51, 42]
    ];
    for (const [sx, sy, at] of sparks) {
      const d = (f - at + PERIOD) % PERIOD;
      if (d < 6) {
        const r = [0, 1, 2, 2, 1, 0][d];
        px(out, sx, sy, WHT[4]);
        for (let k = 1; k <= r; k++) {
          px(out, sx - k, sy, k === r ? GLINT : WHT[4]);
          px(out, sx + k, sy, k === r ? GLINT : WHT[4]);
          px(out, sx, sy - k, k === r ? GLINT : WHT[4]);
          px(out, sx, sy + k, k === r ? GLINT : WHT[4]);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    return canvas;
  };
})();
return play_go_stones_16bit;
},
function(){
const play_mahjong_tile_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const lay = new Uint32Array(N * N);

  function c32(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }

  const K = c32("#251728");
  const IVORY = [c32("#b8ae96"), c32("#d9d0ba"), c32("#f2ecdc"), c32("#fffdf5")];
  const GREEN_B = [c32("#0c3d24"), c32("#15693d"), c32("#249c57"), c32("#5ed180")];
  const DOT_R = [c32("#801526"), c32("#cc2235"), c32("#f24c4f"), c32("#ffb3a8")];
  const DOT_G = [c32("#0f4d35"), c32("#188054"), c32("#2db874"), c32("#94f0ba")];
  const WHITE = c32("#ffffff");
  const GOLD = c32("#ffe875");
  const SHAD = c32("#4f4966");

  const PERIOD = 48;

  function px(b, x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    b[y * N + x] = c;
  }

  function merge(edge) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) {
          out[i] = edge;
        }
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (lay[i]) out[i] = lay[i];
    }
    lay.fill(0);
  }

  // Crisp ornamental circular pinzu pip (no letters, purely geometric rings)
  function drawPin(cx, cy, r, ramp) {
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        let c;
        if (d > r - 0.9) c = ramp[0];
        else if (d > r - 1.8) c = ramp[1];
        else if (d < r * 0.38) c = (dx < 0 && dy < 0) ? WHITE : ramp[2];
        else if (d < r * 0.56) c = IVORY[3];
        else c = (dx + dy < 0) ? ramp[3] : ramp[2];
        px(lay, cx + dx, cy + dy, c);
      }
    }
  }

  // Rounded 3D mahjong tile with ivory front layer & thick emerald-green back layer
  function drawTile(x, y, w, h, dots, sheen) {
    lay.fill(0);
    const dGreen = 5; // emerald-green acrylic back thickness
    const dIvory = 2; // ivory front lamination step
    const dTot = dGreen + dIvory;
    const rad = 2;

    // 1. Emerald-green back body extrusion (top & right depth visible!)
    for (let j = -dTot; j < h - dTot; j++) {
      for (let i = dTot; i < w + dTot; i++) {
        const ci = i - dTot < rad ? rad - (i - dTot) : (i - dTot > w - 1 - rad ? (i - dTot) - (w - 1 - rad) : 0);
        const cj = j + dTot < rad ? rad - (j + dTot) : (j + dTot > h - 1 - rad ? (j + dTot) - (h - 1 - rad) : 0);
        if (ci > 0 && cj > 0 && ci + cj > rad + 0.5) continue;
        const isTop = j < 0;
        px(lay, x + i, y + j, isTop ? GREEN_B[3] : (j > h - 8 ? GREEN_B[0] : GREEN_B[1]));
      }
    }
    // Bridge diagonal right/top bevel pixels between ivory seam and green back
    for (let k = 1; k <= dGreen; k++) {
      for (let i = 1; i < w - 1; i++) {
        px(lay, x + i + k + dIvory - 1, y - k - 1, k === dGreen ? GREEN_B[3] : GREEN_B[2]);
      }
      for (let j = 1; j < h - 1; j++) {
        px(lay, x + w - 1 + k + dIvory - 1, y + j - k - 1, j > h - 8 ? GREEN_B[0] : GREEN_B[1]);
      }
    }

    // 2. Cream ivory lamination side edge
    for (let k = 1; k <= dIvory; k++) {
      for (let i = 1; i < w - 1; i++) {
        px(lay, x + i + k - 1, y - k, IVORY[3]);
      }
      for (let j = 1; j < h - 1; j++) {
        px(lay, x + w - 1 + k - 1, y + j - k, IVORY[0]);
      }
    }

    // 3. Smooth glossy ivory front face with rounded corners
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const ci = i < rad ? rad - i : (i > w - 1 - rad ? i - (w - 1 - rad) : 0);
        const cj = j < rad ? rad - j : (j > h - 1 - rad ? j - (h - 1 - rad) : 0);
        if (ci > 0 && cj > 0 && ci + cj > rad + 0.5) continue;
        let c = IVORY[2];
        if (i === 0 || j === 0) c = IVORY[3];
        else if (i === w - 1 || j === h - 1) c = IVORY[0];
        else if (j > h - 3 || i > w - 3) c = IVORY[1];
        // Passing diagonal glossy reflection sheen on foreground tile
        if (sheen >= 0 && Math.abs((i + j * 0.6) - sheen) < 2.2) c = WHITE;
        px(lay, x + i, y + j, c);
      }
    }

    // Crisp carved circular pinzu patterns (zero text!)
    for (const [dx, dy, r, ramp] of dots) {
      drawPin(x + dx, y + dy, r, ramp);
    }

    merge(K);
  }

  function render(f) {
    out.fill(0);

    // Center tile smoothly slides slightly forward & up-front, gleams brightly, then slides back
    let slide = 0;
    let sheen = -10;
    let spark = 0;
    if (f >= 6 && f < 16) {
      const p = (f - 6) / 10;
      slide = p * p * (3 - 2 * p);
    } else if (f >= 16 && f < 34) {
      slide = 1;
      sheen = ((f - 16) / 14) * 44 - 4;
      if (f >= 19 && f <= 28) spark = 1;
    } else if (f >= 34 && f < 44) {
      const p = (f - 34) / 10;
      slide = 1 - (p * p * (3 - 2 * p));
    }

    const slideY = Math.round(slide * 6);
    const slideX = Math.round(slide * -1);

    // Tight opaque shadow strip under tile bases
    for (let y = 49; y <= 58; y++) {
      for (let x = 7; x <= 60; x++) {
        const u = (x - 34) / 26, v = (y - 53) / 4.5;
        if (u * u + v * v <= 1 && ((x + y) & 1) === 0) px(out, x, y, SHAD);
      }
    }

    // 1. Left tile: 2 crisp stacked circles (top emerald green, bottom ruby red)
    const pin2 = [
      [7.5, 9.0, 3.6, DOT_G],
      [7.5, 20.0, 3.6, DOT_R]
    ];
    // 2. Right tile: 3 diagonal circles (green, red center, green)
    const pin3 = [
      [4.2, 6.2, 2.8, DOT_G],
      [7.5, 14.5, 2.9, DOT_R],
      [10.8, 22.8, 2.8, DOT_G]
    ];
    // 3. Center hero tile: 5 symmetrical circles (4 emerald corners + bright red center)
    const pin5 = [
      [4.2, 6.2, 2.5, DOT_G],
      [10.8, 6.2, 2.5, DOT_G],
      [7.5, 14.5, 3.2, DOT_R],
      [4.2, 22.8, 2.5, DOT_G],
      [10.8, 22.8, 2.5, DOT_G]
    ];

    // Draw side tiles first so sliding center tile cleanly overlaps forward!
    drawTile(7, 23, 16, 30, pin2, -10);
    drawTile(41, 23, 16, 30, pin3, -10);
    drawTile(24 + slideX, 21 + slideY, 16, 30, pin5, sheen);

    // Golden sparkle burst on center tile edge when slid forward
    if (spark) {
      const sx = 24 + slideX + 1;
      const sy = 21 + slideY + 1;
      const r = [0, 1, 2, 3, 3, 2, 2, 1, 1, 0][f - 19];
      px(out, sx, sy, WHITE);
      for (let k = 1; k <= r; k++) {
        px(out, sx - k, sy, k === r ? GOLD : WHITE);
        px(out, sx + k, sy, k === r ? GOLD : WHITE);
        px(out, sx, sy - k, k === r ? GOLD : WHITE);
        px(out, sx, sy + k, k === r ? GOLD : WHITE);
      }
      // Subtle small second twinkle on red center pip
      const cx = 24 + slideX + 8;
      const cy = 21 + slideY + 15;
      if (f >= 22 && f <= 26) {
        px(out, cx - 1, cy - 1, WHITE);
        px(out, cx - 2, cy - 1, GOLD);
        px(out, cx, cy - 1, GOLD);
        px(out, cx - 1, cy - 2, GOLD);
      }
    }

    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    return canvas;
  };
})();
return play_mahjong_tile_16bit;
}
]);
