window.pixelBatch("7361-hi",[
function(){
const rowing_coxswain_mega_hi = (() => {
  // ボートの掛け声用小型拡声器　12fps・24コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  // Glossy racing crimson megaphone shell
  const red = [
    hex("#360b14"), hex("#5e131e"), hex("#8c1e26"), hex("#ba2c2e"),
    hex("#e0463c"), hex("#f66e56"), hex("#ff9e82"), hex("#ffd8cc"), hex("#fff4f0")
  ];
  // Deep crimson shadowed inner bell horn
  const redIn = [
    hex("#1c070d"), hex("#2e0b14"), hex("#47121c"), hex("#631b24"), hex("#82252e")
  ];
  // Glossy cream/white racing stripes, lip rim, lanyard cord & driver cone
  const white = [
    hex("#6c7287"), hex("#989fb5"), hex("#c1c7d8"), hex("#dee2ee"),
    hex("#f2f4fa"), hex("#ffffff")
  ];
  // Vibrant blue acoustic rhythm waves
  const wave = [
    hex("#0e3269"), hex("#1857ad"), hex("#2882e0"), hex("#54b3fc"),
    hex("#9ce0ff"), hex("#e6f8ff")
  ];
  const metal = [hex("#383d4f"), hex("#6a738c"), hex("#a4adc4"), hex("#e2e8f5")];
  const inkD = hex("#210d14");
  const inkM = hex("#421b20");
  const inkL = hex("#6e3638");

  function pick(ramp, v, sx, sy, ds) {
    const d = (bayer[sy & 3][sx & 3] / 16 - 0.5) * (ds || 0.34);
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + d), 0, ramp.length - 1)];
  }

  // Precompute tilted racing megaphone body + lanyard cord centered nicely left-of-center (so waves burst right!)
  // Axis goes from rear mouthpiece (24, 92) tilted up-right to bell front center (95, 67)
  const x0 = 26, y0 = 92;
  const x1 = 92, y1 = 68;
  const dxA = x1 - x0, dyA = y1 - y0;
  const lenA = Math.hypot(dxA, dyA);
  const ux = dxA / lenA, uy = dyA / lenA; // unit forward axis
  const nx = -uy, ny = ux; // unit upward/downward perpendicular (down-right)

  const baseBuf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);

  function put(x, y, col) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    baseBuf[y * S + x] = col;
    occ[y * S + x] = 1;
  }

  // 1) Hanging white braided wrist lanyard cord loop dangling downward-left from rear grip!
  for (let i = 0; i <= 140; i++) {
    const t = i / 140;
    const ang = t * Math.PI * 2;
    const lx = 43 + Math.sin(ang) * 14 - Math.sin(ang * 2) * 2.5;
    const ly = 117 - Math.cos(ang) * 21;
    for (let oy = -3; oy <= 3; oy++) for (let ox = -3; ox <= 3; ox++) {
      const d = Math.hypot(ox, oy);
      if (d <= 2.9) {
        const px = Math.round(lx + ox), py = Math.round(ly + oy);
        const braid = Math.sin(t * 58 + (ox + oy) * 0.7) * 0.14;
        const v = 0.56 + (1 - d / 2.9) * 0.30 - oy * 0.08 + braid;
        put(px, py, pick(white, v, px, py, 0.28));
      }
    }
  }
  // Tiny steel lanyard clasp bead attaching cord to handle base
  for (let oy = -3; oy <= 3; oy++) for (let ox = -4; ox <= 4; ox++) {
    if (Math.hypot(ox / 4, oy / 3) <= 1.0) put(46 + ox, 95 + oy, pick(metal, 0.55 - oy * 0.12, 46 + ox, 95 + oy, 0.2));
  }

  // 2) Megaphone conical ABS shell + rear mouthpiece cup + flared white lip + deep crimson interior cone!
  for (let y = 20; y <= 130; y++) {
    for (let x = 14; x <= 122; x++) {
      const rx = x - x0, ry = y - y0;
      const s = rx * ux + ry * uy; // distance along cone axis: 0 rear .. lenA front bell
      const h = rx * nx + ry * ny; // signed perpendicular offset

      // Slight ergonomic pistol grip handle peeking below rear neck
      const inGrip = (s >= 14 && s <= 27 && h >= 11 && h <= 30 && Math.abs(h - 20) <= 11);
      if (inGrip && Math.abs(s - 20 + (h - 11) * 0.2) < 5.5) {
        const gn = (s - 20) / 5.5;
        put(x, y, pick(white, 0.55 - gn * 0.22 - (h - 11) * 0.015, x, y, 0.28));
        continue;
      }

      if (s < -6 || s > lenA + 16) continue;
      const t = clamp(s / lenA, 0, 1);
      // Graceful flared trumpet/megaphone curve radius
      const rad = s < 0 ? 11.5 - Math.abs(s) * 0.25 : 10.5 + Math.pow(t, 1.38) * 30.5;
      const rimDepth = 12.0; // perspective oval squish ratio at flared bell opening!

      // Bell front oval mouth opening centered at (x1, y1)
      const ms = (s - lenA) / rimDepth;
      const mh = h / 41.0;
      const dMouth = Math.hypot(ms, mh);

      // Inside dark hollow mouth opening (visible facing right-front!)
      if (dMouth <= 0.90 && s > lenA - 12) {
        // Central white acoustic cone tweeter dome peeking inside!
        const dDome = Math.hypot((s - (lenA - 6)) / 5.5, h / 11.5);
        if (dDome <= 1.0) {
          put(x, y, pick(white, 0.35 + (1 - dDome) * 0.55 - mh * 0.2, x, y, 0.25));
        } else {
          // Deep shadowed crimson trumpet throat with subtle circular acoustic ribbing
          const rib = Math.sin(dMouth * 24) * 0.06;
          put(x, y, pick(redIn, 0.25 + (1 - dMouth) * 0.32 - mh * 0.25 + rib, x, y, 0.28));
        }
        continue;
      }

      // Flared rounded white molded bell rim lip!
      if (dMouth > 0.90 && dMouth <= 1.06 && s > lenA - 14) {
        const lipN = (dMouth - 0.98) / 0.08;
        const v = 0.68 - Math.abs(lipN) * 0.25 - mh * 0.30 + (ms > 0 ? 0.14 : -0.10);
        put(x, y, pick(white, v, x, y, 0.26));
        continue;
      }

      if (s > lenA) continue;
      if (Math.abs(h) > rad) continue;

      const nh = h / rad; // -1 top edge .. +1 bottom edge
      const nz = Math.sqrt(Math.max(0, 1 - nh * nh));
      const grain = (snoise(x * 0.35, y * 0.35) - 0.5) * 0.06;

      // Iconic molded white racing stripe bands across megaphone barrel!
      const isRearCap = s < 5;
      const isWhiteBand = (t > 0.36 && t < 0.51) || (t > 0.86 && t <= 0.95);
      let v = 0.28 + 0.52 * nz - 0.26 * nh + grain;
      // Crisp specular gloss streak sweeping along upper side of cone
      if (Math.abs(nh + 0.44) < 0.22) v += 0.28;
      // Slight shadow near rear mouthpiece junction
      if (t < 0.14) v -= 0.16;

      if (isRearCap) {
        put(x, y, pick(white, 0.48 + 0.35 * nz - 0.22 * nh, x, y, 0.26));
      } else if (isWhiteBand) {
        put(x, y, pick(white, 0.42 + 0.44 * nz - 0.22 * nh + (Math.abs(nh + 0.42) < 0.18 ? 0.18 : 0), x, y, 0.26));
      } else {
        put(x, y, pick(red, v, x, y, 0.30));
      }
    }
  }

  // Selective crisp outline around megaphone & wrist loop
  const staticOut = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { staticOut[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        staticOut[i] = y > 95 ? inkD : y < 52 ? inkL : inkM;
      }
    }
  }
  for (let y = 2; y < S - 2; y++) {
    for (let x = 2; x < S - 2; x++) {
      const i = y * S + x;
      if (!staticOut[i] && y > 110 && occ[i - S] && !occ[i + S]) staticOut[i] = inkD;
    }
  }

  // Crisp rhythmic curved blue sound wave arcs shooting out of flared bell!
  function drawWaveArc(dist, halfSpanAng, thick, brightness) {
    const ox = 95, oy = 67;
    const baseAng = -0.34; // aligned with megaphone tilt!
    const steps = Math.ceil(halfSpanAng * dist * 4 + 8);
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const a = baseAng + (u * 2 - 1) * halfSpanAng;
      // Taper cleanly at tips of each curved wave arc
      const taper = Math.sin(u * Math.PI);
      const rT = Math.max(0.9, thick * (0.45 + 0.65 * taper));
      const px = ox + Math.cos(a) * dist;
      const py = oy + Math.sin(a) * dist;
      const lim = Math.ceil(rT + 1.2);
      for (let oy0 = -lim; oy0 <= lim; oy0++) {
        for (let ox0 = -lim; ox0 <= lim; ox0++) {
          const sx = Math.round(px + ox0), sy = Math.round(py + oy0);
          if (sx < 8 || sx >= S - 8 || sy < 8 || sy >= S - 8) continue;
          const d = Math.hypot(ox0, oy0);
          if (d > rT + 1.0) continue;
          if (d > rT) {
            if (!out[sy * S + sx]) out[sy * S + sx] = wave[0];
          } else {
            const v = brightness * (0.65 + 0.35 * (1 - d / rT)) - Math.abs(u - 0.5) * 0.28;
            out[sy * S + sx] = pick(wave, v, sx, sy, 0.25);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 24;
    const ph = (t / 24) * Math.PI * 2;
    // Crisp energetic shouting megaphone recoil/bounce on beat!
    const kick = Math.sin(ph * 2);
    const shiftX = kick > 0.3 ? -2 : 0;
    const shiftY = kick > 0.3 ? 1 : 0;

    for (let y = 12; y < S - 10; y++) {
      const sr = y * S;
      const dr = (y + shiftY) * S;
      for (let x = 10; x < 126; x++) {
        const c = staticOut[sr + x];
        if (c) out[dr + x + shiftX] = c;
      }
    }

    // Three staggered bold blue rhythm wave arcs propagating right from bell (stay strictly <= x=150!)
    for (let k = 0; k < 3; k++) {
      const u = ((t / 24) + k * 0.333) % 1;
      const dist = 16 + u * 35; // 16..51px -> x max ~146 (18px right margin!)
      const span = 0.44 + u * 0.30;
      const thick = (k === 1 ? 3.2 : 2.8) * (1 - u * 0.32);
      const bright = 0.96 - u * 0.26;
      drawWaveArc(dist, span, thick, bright);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rowing_coxswain_mega_hi;
},
function(){
const golden_gorse_thorny_twig_hi = (() => {
  // 黄金の小花が密集するハリエニシダ　12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  // Deep forest-pine ribbed gorse stems & sharp emerald spines
  const stem = [
    hex("#102216"), hex("#1c3d22"), hex("#2b5c2c"), hex("#3f7b37"),
    hex("#5c9c43"), hex("#82ba54")
  ];
  const bark = [hex("#2b1e14"), hex("#4c3520"), hex("#70502e"), hex("#946e42")];
  // Vivid golden-yellow gorse pea-blossom petals with warm amber inner calyx depth!
  const gold = [
    hex("#5e240b"), hex("#8f3f0e"), hex("#bf6210"), hex("#e38b16"),
    hex("#f7b21f"), hex("#ffd43b"), hex("#ffeb6e"), hex("#fff7b3"), hex("#fffee0")
  ];
  const inkD = hex("#131d14");
  const inkF = hex("#4c230f");

  function pick(ramp, v, sx, sy, ds) {
    const d = (bayer[sy & 3][sx & 3] / 16 - 0.5) * (ds || 0.34);
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + d), 0, ramp.length - 1)];
  }

  // Branch structure definitions rooted at lower-left woody stem base (30, 134)
  const branches = [
    { pts: [[30, 134], [52, 118], [78, 96], [105, 68], [130, 39]], w0: 5.5, w1: 2.0, bark: true },
    { pts: [[56, 114], [43, 92], [35, 70], [38, 49]], w0: 3.4, w1: 1.5, bark: false },
    { pts: [[74, 99], [96, 102], [122, 95], [140, 84]], w0: 3.2, w1: 1.4, bark: false },
    { pts: [[86, 86], [76, 61], [74, 38]], w0: 2.8, w1: 1.3, bark: false },
    { pts: [[102, 70], [124, 62], [142, 54]], w0: 2.6, w1: 1.2, bark: false },
    { pts: [[48, 121], [74, 124], [99, 121]], w0: 2.8, w1: 1.3, bark: false }
  ];

  // Needle-sharp dark green gorse thorns radiating along branches
  const thorns = [
    [40,126,-1.9,11],[50,104,-2.4,12],[40,83,-2.8,11],[34,62,-2.2,10],
    [66,108,0.8,12],[85,112,1.1,12],[108,100,1.2,11],[126,90,0.8,11],
    [82,78,-2.1,12],[78,52,-1.6,10],[108,65,0.4,11],[126,56,-0.7,11],
    [118,50,-1.8,11],[134,42,-1.0,10],[64,126,1.3,10],[90,125,0.9,11]
  ];

  // Densely clustered golden pea-shaped gorse blossoms (rich layered petals, varied angles!)
  const blossoms = [
    // Main upper-right crown sweep
    { x: 129, y: 39, r: 9.5, a: -0.6 }, { x: 120, y: 47, r: 10.5, a: -1.1 },
    { x: 112, y: 55, r: 10.2, a: 0.4 }, { x: 127, y: 57, r: 9.8, a: 0.2 },
    { x: 138, y: 54, r: 8.8, a: -0.3 }, { x: 104, y: 65, r: 10.5, a: -0.8 },
    { x: 118, y: 68, r: 9.5, a: 0.9 },
    // Left vertical shoot cluster
    { x: 39, y: 49, r: 9.2, a: -1.4 }, { x: 37, y: 60, r: 10.0, a: -2.0 },
    { x: 46, y: 65, r: 9.8, a: -0.5 }, { x: 35, y: 74, r: 9.2, a: 2.3 },
    { x: 45, y: 80, r: 10.2, a: -0.9 }, { x: 40, y: 92, r: 9.5, a: -1.7 },
    { x: 52, y: 96, r: 9.8, a: 0.6 },
    // Center vertical sprig cluster
    { x: 74, y: 39, r: 9.0, a: -1.5 }, { x: 76, y: 49, r: 10.0, a: -0.8 },
    { x: 84, y: 57, r: 10.4, a: 0.5 }, { x: 72, y: 62, r: 9.6, a: -2.2 },
    { x: 85, y: 72, r: 10.5, a: -0.3 }, { x: 75, y: 82, r: 10.0, a: 1.2 },
    { x: 92, y: 82, r: 10.2, a: 0.8 },
    // Right mid cluster
    { x: 101, y: 99, r: 10.2, a: 0.4 }, { x: 114, y: 96, r: 10.0, a: -0.5 },
    { x: 127, y: 91, r: 9.6, a: 0.3 }, { x: 138, y: 84, r: 8.6, a: -0.2 },
    { x: 108, y: 85, r: 9.2, a: -1.0 },
    // Lower left & right accents
    { x: 65, y: 107, r: 9.8, a: 1.0 }, { x: 58, y: 119, r: 9.0, a: 0.7 },
    { x: 73, y: 121, r: 9.6, a: 0.2 }, { x: 87, y: 120, r: 9.8, a: -0.4 },
    { x: 99, y: 119, r: 8.8, a: 0.5 }
  ];

  // Sway displacement anchored at woody stem base (30, 134)
  function swayPt(x, y, wind) {
    const dx = x - 30, dy = 134 - y;
    const dist = Math.hypot(dx, dy);
    const flex = Math.pow(dist / 135, 1.55);
    return [x + wind * flex * 7.5, y - Math.abs(wind) * flex * 1.4];
  }

  // Precompute integer-pixel stamps for thorns, branch segments, and flowers so drawFrame runs in <0.4ms!
  function buildBranchStamp(x0, y0, x1, y1, w0, w1, useBark) {
    const mx = Math.round((x0 + x1) * 0.5), my = Math.round((y0 + y1) * 0.5);
    const map = new Map();
    const len = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(len * 1.8));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const px = x0 + (x1 - x0) * t, py = y0 + (y1 - y0) * t;
      const r = w0 + (w1 - w0) * t;
      const lim = Math.ceil(r + 1.2);
      for (let oy = -lim; oy <= lim; oy++) for (let ox = -lim; ox <= lim; ox++) {
        const d = Math.hypot(ox, oy);
        if (d > r + 1.0) continue;
        const sx = Math.round(px + ox), sy = Math.round(py + oy);
        const key = (sx << 9) | (sy & 511);
        const isOut = d > r;
        if (isOut && map.has(key)) continue;
        const col = isOut ? inkD : pick(useBark && t < 0.45 ? bark : stem, 0.48 - (ox / r) * 0.24 - (oy / r) * 0.26 + (hash2(sx, sy) - 0.5) * 0.14, sx, sy, 0.30);
        map.set(key, [sx - mx, sy - my, col, isOut ? 1 : 0]);
      }
    }
    const fill = [], edge = [];
    map.forEach(v => { (v[3] ? edge : fill).push(v[0], v[1], v[2]); });
    return { mx, my, fill: Int32Array.from(fill), edge: Int32Array.from(edge) };
  }

  function buildThornStamp(tx, ty, ang, len) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const map = new Map();
    for (let s = 0; s <= len; s++) {
      const t = s / len;
      const hw = Math.max(0.6, (1 - t) * 2.2);
      const px = tx + ca * s, py = ty + sa * s;
      const lim = Math.ceil(hw + 1);
      for (let oy = -lim; oy <= lim; oy++) for (let ox = -lim; ox <= lim; ox++) {
        const d = Math.hypot(ox, oy);
        if (d > hw + 0.9) continue;
        const sx = Math.round(px + ox), sy = Math.round(py + oy);
        const key = (sx << 9) | (sy & 511);
        const isOut = d > hw;
        if (isOut && map.has(key)) continue;
        const col = isOut ? inkD : pick(stem, 0.46 + t * 0.34 - (oy / hw) * 0.16, sx, sy, 0.25);
        map.set(key, [sx - tx, sy - ty, col, isOut ? 1 : 0]);
      }
    }
    const fill = [], edge = [];
    map.forEach(v => { (v[3] ? edge : fill).push(v[0], v[1], v[2]); });
    return { mx: tx, my: ty, fill: Int32Array.from(fill), edge: Int32Array.from(edge) };
  }

  function buildFlowerStamp(r, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const lim = Math.ceil(r + 2.5);
    const arr = [], arrLit = [];
    for (let oy = -lim; oy <= lim; oy++) {
      for (let ox = -lim; ox <= lim; ox++) {
        const u = (ox * ca + oy * sa) / r;
        const v = (-ox * sa + oy * ca) / r;
        const d1 = Math.hypot((u - 0.18) / 0.78, v / 0.82);
        const d2 = Math.hypot((u + 0.34) / 0.62, (v - 0.28) / 0.56);
        const d3 = Math.hypot((u + 0.34) / 0.62, (v + 0.28) / 0.56);
        const d = Math.min(d1, d2, d3);
        if (d > 1.13) continue;
        if (d > 0.96) {
          arr.push(ox, oy, inkF);
          arrLit.push(ox, oy, inkF);
          continue;
        }
        const fine = (hash2(ox + 17, oy + 31) - 0.5) * 0.08;
        let val = 0.58 + (1 - d) * 0.30 - (oy / r) * 0.22 - (ox / r) * 0.10 + fine;
        if (Math.hypot(u + 0.10, v) < 0.28) val = 0.18 + d * 0.35;
        else if (Math.abs(d1 - Math.min(d2, d3)) < 0.09) val -= 0.24;
        if (d1 < 0.45 && oy < 1) val += 0.18;
        const c1 = pick(gold, val, ox + 16, oy + 16, 0.28);
        const c2 = pick(gold, val + 0.24, ox + 16, oy + 16, 0.28);
        arr.push(ox, oy, c1);
        arrLit.push(ox, oy, c2);
      }
    }
    return { norm: Int32Array.from(arr), lit: Int32Array.from(arrLit) };
  }

  const thornStamps = thorns.map(th => buildThornStamp(th[0], th[1], th[2], th[3]));
  const branchStamps = [];
  for (let i = 0; i < branches.length; i++) {
    const br = branches[i];
    for (let p = 0; p < br.pts.length - 1; p++) {
      const a = br.pts[p], b = br.pts[p + 1];
      const w0 = br.w0 + (br.w1 - br.w0) * (p / (br.pts.length - 1));
      const w1 = br.w0 + (br.w1 - br.w0) * ((p + 1) / (br.pts.length - 1));
      branchStamps.push(buildBranchStamp(a[0], a[1], b[0], b[1], w0, w1, br.bark));
    }
  }
  const flowerStamps = blossoms.map(fl => ({
    x: fl.x, y: fl.y,
    ...buildFlowerStamp(fl.r, fl.a)
  }));

  function blit(arr, ox, oy, onlyEmpty) {
    for (let i = 0; i < arr.length; i += 3) {
      const x = ox + arr[i], y = oy + arr[i + 1];
      if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) continue;
      const idx = y * S + x;
      if (!onlyEmpty || !out[idx]) out[idx] = arr[i + 2];
    }
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;
    const wind = Math.sin(ph);

    // 1) Sharp dark-green thorny spines first
    for (let i = 0; i < thornStamps.length; i++) {
      const st = thornStamps[i];
      const [sx, sy] = swayPt(st.mx, st.my, wind);
      const sxi = Math.round(sx), syi = Math.round(sy);
      blit(st.edge, sxi, syi, true);
      blit(st.fill, sxi, syi, false);
    }

    // 2) Woody stems & pine-green twigs
    for (let i = 0; i < branchStamps.length; i++) {
      const st = branchStamps[i];
      const [sx, sy] = swayPt(st.mx, st.my, wind);
      const sxi = Math.round(sx), syi = Math.round(sy);
      blit(st.edge, sxi, syi, true);
      blit(st.fill, sxi, syi, false);
    }

    // 3) Lush dense golden pea-shaped gorse blossoms bouncing cheerfully!
    for (let i = 0; i < flowerStamps.length; i++) {
      const fl = flowerStamps[i];
      const [fx, fy] = swayPt(fl.x, fl.y, wind);
      const bob = Math.sin(ph * 2 + i * 0.7) * 0.9;
      const isLit = Math.sin(ph * 2 - i * 0.45) > 0.78;
      blit(isLit ? fl.lit : fl.norm, Math.round(fx), Math.round(fy + bob), false);
    }

    // Crisp bouncing golden sunlit sparkles among blossoms
    const glints = [[126, 40, 0.0], [79, 53, 0.35], [44, 67, 0.65], [116, 94, 0.85]];
    for (let i = 0; i < glints.length; i++) {
      const [gx, gy, gp] = glints[i];
      const life = Math.sin(ph * 2 + gp * Math.PI * 2);
      if (life > 0.6) {
        const [sx, sy] = swayPt(gx, gy, wind);
        const sxi = Math.round(sx), syi = Math.round(sy);
        const sz = life > 0.85 ? 4 : 2;
        for (let m = -sz; m <= sz; m++) {
          const c = Math.abs(m) <= 1 ? gold[8] : gold[6];
          out[syi * S + sxi + m] = c;
          out[(syi + m) * S + sxi] = c;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return golden_gorse_thorny_twig_hi;
},
function(){
const fluorite_banded_slice_hi = (() => {
  // 紫と緑の縞が美しい蛍石板　12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  // Luminous translucent banded fluorite crystal ramps!
  const violet = [
    hex("#1b0e2e"), hex("#341a58"), hex("#542a87"), hex("#7741b3"),
    hex("#9d63d6"), hex("#c292ed"), hex("#e2c7fb"), hex("#f6ecff")
  ];
  const teal = [
    hex("#0e2b2f"), hex("#144c4d"), hex("#1d736e"), hex("#2c9c8e"),
    hex("#4cc4ae"), hex("#82e3ca"), hex("#bbf5e4"), hex("#e8fff8")
  ];
  const white = [
    hex("#6c7a8f"), hex("#96a6bc"), hex("#bcc9d9"), hex("#dae4ee"),
    hex("#edf3f8"), hex("#ffffff")
  ];
  const darkWall = [
    hex("#161124"), hex("#261e3b"), hex("#382f52"), hex("#4e466e"), hex("#6e6591")
  ];
  const inkD = hex("#130d1f");
  const inkM = hex("#2f234a");
  const inkL = hex("#584978");

  function pick(ramp, v, sx, sy, ds) {
    const d = (bayer[sy & 3][sx & 3] / 16 - 0.5) * (ds || 0.32);
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + d), 0, ramp.length - 1)];
  }

  // Point-in-polygon helper
  function inPoly(px, py, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i][0], yi = poly[i][1];
      const xj = poly[j][0], yj = poly[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  // Hexagonal slab top polished face (spanning roughly x=22..144, y=18..146 -> ~79% occupancy!)
  const topPoly = [
    [64, 17], [120, 26], [144, 72], [116, 124], [54, 130], [24, 82], [34, 39]
  ];
  // Side bevel crystal matrix wall polygons beneath front edges
  const wallLeft = [[24, 82], [54, 130], [54, 146], [26, 99]];
  const wallMid = [[54, 130], [116, 124], [114, 141], [54, 146]];
  const wallRight = [[116, 124], [144, 72], [143, 88], [114, 141]];

  const baseBuf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  const topMask = new Uint8Array(S * S);
  const bandPos = new Float32Array(S * S); // diagonal band axis for animated sheen sweep!

  // Diagonal fluorite mineral strata vector (crisp parallel banding from top-left to bottom-right!)
  const bx = 0.72, by = 0.69;

  function fluoriteColor(pos, x, y) {
    // Rich alternating crystal stripes with fine crystalline sub-bands & feathery inclusions!
    const micro = (snoise(x * 0.14, y * 0.14) - 0.5) * 0.032;
    const vein = (snoise(x * 0.42 + y * 0.08, y * 0.42 - x * 0.08) - 0.5) * 0.14;
    const cleat = Math.sin(pos * 1.45) * 0.06; // subtle straight cleavage line sheen
    const p = pos + micro * 8.0; // normalized along -55 .. +55

    let ramp, v;
    if (p < -33) { ramp = violet; v = 0.46 + (p + 55) * 0.012; }
    else if (p < -27) { ramp = white; v = 0.72 - Math.abs(p + 30) * 0.08; }
    else if (p < -18) { ramp = violet; v = 0.62 - Math.abs(p + 22.5) * 0.03; }
    else if (p < -12) { ramp = white; v = 0.78 - Math.abs(p + 15) * 0.06; }
    else if (p < 2) { ramp = teal; v = 0.52 + (p + 12) * 0.018; }
    else if (p < 14) { ramp = teal; v = 0.70 - (p - 2) * 0.018; }
    else if (p < 22) { ramp = white; v = 0.80 - Math.abs(p - 18) * 0.05; }
    else if (p < 36) { ramp = violet; v = 0.58 - (p - 22) * 0.014; }
    else if (p < 42) { ramp = white; v = 0.70; }
    else { ramp = teal; v = 0.36 + (55 - p) * 0.012; }

    // Subtle crisp dark translucent step seams right between band transitions!
    const edges = [-33, -27, -18, -12, 2, 14, 22, 36, 42];
    for (let i = 0; i < edges.length; i++) {
      const dist = Math.abs(p - edges[i]);
      if (dist < 0.9) v -= 0.16;
      else if (dist < 2.1 && p > edges[i]) v += 0.12;
    }

    // Feathery translucent crystal inclusion texture & faint cross-cleavage scratches
    const crack = Math.abs(Math.sin((x * 0.25 - y * 0.21) + snoise(x * 0.09, y * 0.09) * 3));
    if (crack > 0.985) v += 0.16;
    return pick(ramp, v + vein + cleat, x, y, 0.30);
  }

  for (let y = 15; y <= 149; y++) {
    for (let x = 20; x <= 147; x++) {
      const idx = y * S + x;
      if (inPoly(x, y, topPoly)) {
        const p = (x - 82) * bx + (y - 74) * by;
        let col = fluoriteColor(p, x, y);
        // Subtle bright beveled edge chamfer highlight around upper-left edges
        const isEdge = !inPoly(x - 2, y - 2, topPoly) || !inPoly(x, y - 2, topPoly);
        if (isEdge && y < 86) {
          col = pick(white, 0.85, x, y, 0.2);
        }
        baseBuf[idx] = col;
        occ[idx] = 1;
        topMask[idx] = 1;
        bandPos[idx] = p;
      } else if (inPoly(x, y, wallLeft)) {
        const grain = snoise(x * 0.3, y * 0.3);
        const p = (x - 82) * bx + (y - 74) * by;
        const v = 0.42 + (grain - 0.5) * 0.26 - ((y - 90) / 55) * 0.22;
        baseBuf[idx] = pick(Math.abs(p - 10) < 22 ? teal : violet, v * 0.58, x, y, 0.32);
        occ[idx] = 1;
      } else if (inPoly(x, y, wallMid)) {
        const grain = snoise(x * 0.28, y * 0.36);
        const p = (x - 82) * bx + (y - 74) * by;
        const v = 0.28 + (grain - 0.5) * 0.24 - ((y - 122) / 22) * 0.16;
        baseBuf[idx] = pick(Math.abs(p - 4) < 18 ? teal : darkWall, v * 0.82, x, y, 0.34);
        occ[idx] = 1;
      } else if (inPoly(x, y, wallRight)) {
        const grain = snoise(x * 0.35, y * 0.25);
        const v = 0.22 + (grain - 0.5) * 0.20 - ((x - 112) / 30) * 0.12;
        baseBuf[idx] = pick(darkWall, v, x, y, 0.30);
        occ[idx] = 1;
      }
    }
  }

  // Selective crisp harmonious outline
  const staticOut = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { staticOut[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        staticOut[i] = y > 112 ? inkD : y < 48 ? inkL : inkM;
      }
    }
  }
  for (let y = 2; y < S - 2; y++) {
    for (let x = 2; x < S - 2; x++) {
      const i = y * S + x;
      if (!staticOut[i] && y > 125 && occ[i - S] && !occ[i + S]) staticOut[i] = inkD;
    }
  }

  return function(frame = 0) {
    out.set(staticOut);
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;
    // Sweeping glassy translucent crystal sheen traveling smoothly across the parallel color bands!
    const sweep = ((t / 48) * 145) - 72;

    for (let y = 16; y <= 132; y++) {
      const row = y * S;
      for (let x = 22; x <= 146; x++) {
        if (!topMask[row + x]) continue;
        const d = bandPos[row + x] - sweep;
        if (Math.abs(d) < 3.4) {
          out[row + x] = white[5];
        } else if (Math.abs(d) < 8.5 && ((x + y) & 1) === 0) {
          out[row + x] = white[4];
        } else if (Math.abs(d - 14) < 2.2) {
          out[row + x] = white[4];
        }
      }
    }

    // Gentle crisp crystalline facet sparkles twinkling along polished mineral bands!
    const stars = [
      { x: 64, y: 52, p: 0.0 },
      { x: 96, y: 68, p: 0.35 },
      { x: 78, y: 98, p: 0.68 },
      { x: 112, y: 84, p: 0.85 }
    ];
    for (let i = 0; i < stars.length; i++) {
      const st = stars[i];
      const life = Math.sin(ph * 2 - st.p * Math.PI * 2);
      if (life > 0.58) {
        const sz = life > 0.84 ? 5 : 3;
        for (let m = -sz; m <= sz; m++) {
          const c = Math.abs(m) <= 1 ? white[5] : teal[6];
          out[st.y * S + st.x + m] = c;
          out[(st.y + m) * S + st.x] = c;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fluorite_banded_slice_hi;
},
function(){
const desktop_telegraph_printer_hi = (() => {
  // 細い紙帯を打ち出すテレタイプ機　12fps・24コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  // Vintage crinkle-enamel forest green metal chassis
  const metalG = [
    hex("#0e1c18"), hex("#172d25"), hex("#224236"), hex("#305a49"),
    hex("#43765f"), hex("#5e957a"), hex("#82b699"), hex("#b0d9be")
  ];
  // Warm cream/ivory supply paper roll & emerging telegraph ticker tape
  const paper = [
    hex("#6b5a44"), hex("#968062"), hex("#bda582"), hex("#d9c6a4"),
    hex("#ede0c7"), hex("#f9f3e5"), hex("#fffdf6")
  ];
  // Dark slate keys & recessed printer slot bezel
  const darkKey = [hex("#121218"), hex("#20212b"), hex("#333645"), hex("#4e5266"), hex("#747991")];
  const chrome = [hex("#3a3e4d"), hex("#6f768c"), hex("#aab2c7"), hex("#e2e8f5"), hex("#ffffff")];
  const ledOn = hex("#ff9e38");
  const ledCore = hex("#fff4b0");
  const ledOff = hex("#45352a");
  const inkText = hex("#261d1c");
  const inkD = hex("#101a16");
  const inkM = hex("#24362e");
  const inkL = hex("#486959");

  function pick(ramp, v, sx, sy, ds) {
    const d = (bayer[sy & 3][sx & 3] / 16 - 0.5) * (ds || 0.34);
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + d), 0, ramp.length - 1)];
  }

  const baseBuf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  function put(x, y, col) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    baseBuf[y * S + x] = col;
    occ[y * S + x] = 1;
  }

  // 1) Coiled cream paper supply roll mounted atop back-left housing (cx=58, cy=48)
  const spX = 58, spY = 48;
  for (let y = 26; y <= 68; y++) {
    for (let x = 38; x <= 78; x++) {
      const dx = (x - spX) / 18;
      const dy = (y - spY) / 18;
      const d = Math.hypot(dx, dy);
      if (d > 1.0) continue;
      if (d < 0.28) {
        // Dark hollow cardboard spindle tube core
        put(x, y, pick(darkKey, 0.25 + (1 - d / 0.28) * 0.12, x, y, 0.2));
      } else {
        // Concentric wound cream paper spool lines!
        const rings = Math.sin(d * 34) * 0.08;
        const v = 0.58 + (1 - d) * 0.18 - dx * 0.14 - dy * 0.18 + rings;
        put(x, y, pick(paper, v, x, y, 0.30));
      }
    }
  }
  // Chrome roll bracket holding left side of supply spool
  for (let y = 44; y <= 62; y++) for (let x = 35; x <= 42; x++) {
    put(x, y, pick(chrome, 0.58 - Math.abs(x - 38) * 0.10, x, y, 0.24));
  }

  // 2) Main heavy vintage forest-green teletype metal cabinet (x=21..114, y=56..132)
  for (let y = 56; y <= 134; y++) {
    const isHood = y < 95;
    const xL = isHood ? Math.round(24 - Math.sin(((y - 56) / 39) * Math.PI * 0.5) * 3) : 21;
    const xR = isHood ? Math.round(108 + ((y - 56) / 39) * 6) : 114;
    for (let x = xL; x <= xR; x++) {
      // Rounded upper hood corners
      if (y < 64 && (x < xL + (64 - y) * 0.7 || x > xR - (64 - y) * 0.7)) continue;
      // Fine powder-coat / crinkle cast-enamel texture!
      const crinkle = (hash2(x, y) - 0.5) * 0.12 + (snoise(x * 0.45, y * 0.45) - 0.5) * 0.14;
      let v = 0.44 + crinkle - ((y - 56) / 80) * 0.22 - ((x - 66) / 96) * 0.12;
      // Glossy top rounded hood rim reflection
      if (y >= 57 && y <= 65) v += 0.28 * (1 - (y - 57) / 8);
      // Slight bevel step seam separating upper hood from lower keyboard deck
      if (y === 94 || y === 95) v = 0.12;
      else if (y === 96) v += 0.20;
      // Subtle cast shadows at bottom rubber feet edge
      if (y >= 131) {
        if ((x >= 28 && x <= 39) || (x >= 96 && x <= 107)) put(x, y, pick(darkKey, 0.22, x, y, 0.2));
        continue;
      }
      put(x, y, pick(metalG, v, x, y, 0.32));
    }
  }

  // Front inset chrome-framed printer glass reading slot (x=31..88, y=71..84)
  for (let y = 70; y <= 86; y++) {
    for (let x = 30; x <= 90; x++) {
      const isFrame = y <= 72 || y >= 84 || x <= 32 || x >= 88;
      if (isFrame) {
        put(x, y, pick(chrome, y <= 72 ? 0.72 : y >= 84 ? 0.28 : 0.48, x, y, 0.24));
      } else {
        // Dark interior carriage with peeking white printed roll line!
        const isPaperLine = y >= 76 && y <= 80;
        if (isPaperLine) {
          const isInk = (x % 5 !== 0 && ((x + 3) % 7 < 4));
          put(x, y, isInk && y === 78 ? inkText : pick(paper, 0.72 - (y - 76) * 0.08, x, y, 0.22));
        } else {
          put(x, y, pick(darkKey, 0.18, x, y, 0.2));
        }
      }
    }
  }

  // Small vintage brass/chrome manufacturer badge plate upper-right of hood
  for (let y = 72; y <= 76; y++) for (let x = 96; x <= 106; x++) {
    put(x, y, pick(chrome, y === 72 ? 0.85 : 0.42, x, y, 0.2));
  }

  // Recessed slanted keyboard bay on lower deck (x=28..105, y=100..126)
  for (let y = 99; y <= 126; y++) {
    for (let x = 28; x <= 105; x++) {
      put(x, y, pick(darkKey, 0.10 + (y === 126 ? 0.20 : 0), x, y, 0.22));
    }
  }

  // Right-side protruding brushed-steel tape output chute bezel (x=112..121, y=73..94)
  for (let y = 73; y <= 94; y++) {
    for (let x = 112; x <= 120; x++) {
      const isMouth = (y >= 77 && y <= 89 && x >= 117);
      put(x, y, isMouth ? inkD : pick(chrome, 0.62 - ((y - 73) / 21) * 0.36, x, y, 0.24));
    }
  }

  // Selective crisp outline around static printer body
  const staticOut = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { staticOut[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        staticOut[i] = y > 118 ? inkD : y < 60 ? inkL : inkM;
      }
    }
  }
  for (let y = 2; y < S - 2; y++) {
    for (let x = 2; x < S - 2; x++) {
      const i = y * S + x;
      if (!staticOut[i] && y > 125 && occ[i - S] && !occ[i + S]) staticOut[i] = inkD;
    }
  }

  // Helper to stamp tiny retro round keyboard keys with crisp bouncing chatter!
  function drawKeyboard(pressIdx) {
    const rows = [
      { y: 103, xs: [34,43,52,61,70,79,88,97] },
      { y: 111, xs: [38,47,56,65,74,83,92] },
      { y: 119, xs: [44, 90], space: true }
    ];
    let kCount = 0;
    for (let r = 0; r < rows.length; r++) {
      const row = rows[r];
      if (row.space) {
        // Long vintage ivory spacebar
        const down = (pressIdx === 16) ? 1 : 0;
        for (let y = row.y + down; y <= row.y + 3 + down; y++) {
          for (let x = 48; x <= 84; x++) {
            out[y * S + x] = y === row.y + down ? chrome[3] : pick(chrome, 0.45, x, y, 0.2);
          }
        }
        continue;
      }
      for (let i = 0; i < row.xs.length; i++) {
        const kx = row.xs[i];
        const down = (kCount === pressIdx) ? 1 : 0;
        kCount++;
        const ky = row.y + down;
        // Metal stem shadow underneath
        out[(ky + 3) * S + kx] = darkKey[0];
        for (let oy = -2; oy <= 2; oy++) for (let ox = -3; ox <= 3; ox++) {
          const d = Math.hypot(ox / 3.2, oy / 2.3);
          if (d <= 1.0) {
            out[(ky + oy) * S + (kx + ox)] = oy < 0 ? paper[5] : darkKey[3];
          }
        }
      }
    }
  }

  // Emerging wavy cream ticker-tape ribbon punched with Morse dots/dashes!
  function drawTickerTape(scroll, extLen) {
    const startX = 117;
    const endX = Math.min(148, startX + extLen); // stays comfortably inside x=148 (16px right margin!)
    for (let x = startX; x <= endX; x++) {
      const dist = x - startX;
      // Graceful slight paper-curl droop as tape feeds rightward
      const curlY = Math.round(Math.pow(dist / 28, 1.7) * 8.5);
      const yTop = 78 + curlY;
      const yBot = 89 + curlY;
      // Outline top & bottom borders
      out[(yTop - 1) * S + x] = inkM;
      out[(yBot + 1) * S + x] = inkD;

      // Punched ink Morse pattern scrolling steadily rightward with each click!
      const patternCoord = Math.floor(dist - scroll);
      const isHole = ((patternCoord & 3) === 1);
      const isDash = ((patternCoord + 7) % 11 < 4);
      const isDot = ((patternCoord + 3) % 7 === 0);

      for (let y = yTop; y <= yBot; y++) {
        const ny = (y - yTop) / 11;
        let col = pick(paper, 0.78 - ny * 0.24 - (dist < 4 ? 0.20 : 0), x, y, 0.24);
        // Tiny dark sprocket feed dots along upper/lower tape edge
        if (y === yTop + 2 && isHole) col = darkKey[1];
        // Printed Morse telegraph glyphs along centerline!
        if (y >= yTop + 5 && y <= yTop + 6) {
          if (isDash || isDot) col = inkText;
        }
        out[y * S + x] = col;
      }
    }
    // Torn jagged paper edge cap at right tip of tape!
    for (let y = 78; y <= 89; y++) {
      const curlY = Math.round(Math.pow((endX - startX) / 28, 1.7) * 8.5);
      if (y % 2 === 0) out[(y + curlY) * S + endX + 1] = inkD;
    }
  }

  return function(frame = 0) {
    out.set(staticOut);
    const t = frame % 24;
    // Crisp stepped mechanical chatter clicks ("katakata") advancing every frame cleanly!
    const step = Math.floor(t / 2);
    const ext = 21 + ((t % 12) < 9 ? Math.floor((t % 12) * 1.1) : 10 - (t % 12 - 9) * 3);
    const scroll = t * 1.5;

    // Indicator amber LED lamp blinks briskly on every printed keystroke!
    const ledLit = (t % 4) < 2;
    for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) {
      if (Math.hypot(ox, oy) <= 2.2) {
        out[(82 + oy) * S + (101 + ox)] = ledLit ? (Math.hypot(ox, oy) < 1.2 ? ledCore : ledOn) : ledOff;
      }
    }

    drawKeyboard((step * 5 + (t & 1)) % 17);
    drawTickerTape(scroll, ext);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return desktop_telegraph_printer_hi;
},
function(){
const spiral_coil_binding_comb_hi = (() => {
  // 製本用の青い螺旋リング綴じ具　12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  // Glossy translucent-feeling molded cyan-azure plastic spiral ramp!
  const blue = [
    hex("#091f3d"), hex("#0e3866"), hex("#145896"), hex("#1e7cc4"),
    hex("#36a3e8"), hex("#63c5fa"), hex("#9ce0ff"), hex("#d1f2ff"),
    hex("#eefaff"), hex("#ffffff")
  ];
  const inkD = hex("#0a192e");
  const inkM = hex("#133054");

  function pick(ramp, v, sx, sy, ds) {
    const d = (bayer[sy & 3][sx & 3] / 16 - 0.5) * (ds || 0.30);
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + d), 0, ramp.length - 1)];
  }

  // Precompute 3D helical spiral coil geometry tilted diagonally bottom-left to upper-right!
  // Span ~128px diagonal -> clean ~80% occupancy, safe >=18px margin on all four edges!
  const samples = [];
  const totalTurns = 6.2;
  const totalSteps = 560;
  const ax = 0.80, ay = -0.60; // unit axis going up-right
  const px = 0.60, py = 0.80; // unit perpendicular (down-right)
  const coilLen = 128;
  const coilRad = 25.5;
  const tubeRad = 5.2;

  // Store z-buffer & spiral parameter u (0..1) so animated glossy white glint races seamlessly along helix!
  const zBuf = new Float32Array(S * S);
  const baseBuf = new Uint32Array(S * S);
  const uBuf = new Float32Array(S * S);
  const occ = new Uint8Array(S * S);
  const frontMask = new Uint8Array(S * S);
  zBuf.fill(-999);

  for (let i = 0; i <= totalSteps; i++) {
    const u = i / totalSteps;
    const ang = u * totalTurns * Math.PI * 2 + 0.55;
    // Center point along diagonal axis (82, 82)
    const s = (u - 0.5) * coilLen;
    const rx = Math.cos(ang) * coilRad;
    const rz = Math.sin(ang) * coilRad; // +rz is closer to viewer (front arc!)

    const cx = 82 + s * ax + rx * px;
    const cy = 82 + s * ay + rx * py;
    // Subtle perspective foreshortening + crisp 3D depth separation
    const rTube = tubeRad * (0.90 + (rz / coilRad) * 0.16);
    const lim = Math.ceil(rTube + 1);
    const isFront = rz >= 0;

    for (let oy = -lim; oy <= lim; oy++) {
      for (let ox = -lim; ox <= lim; ox++) {
        const sx = Math.round(cx + ox), sy = Math.round(cy + oy);
        if (sx < 8 || sx >= S - 8 || sy < 8 || sy >= S - 8) continue;
        const ddx = sx - cx, ddy = sy - cy;
        const dist = Math.hypot(ddx, ddy);
        if (dist > rTube) continue;
        const nz = Math.sqrt(Math.max(0, 1 - (dist / rTube) * (dist / rTube)));
        const z = rz + nz * rTube * 0.9;
        const idx = sy * S + sx;
        if (z > zBuf[idx]) {
          zBuf[idx] = z;
          occ[idx] = 1;
          uBuf[idx] = u;
          frontMask[idx] = isFront ? 1 : 0;

          const nx = ddx / rTube, ny = ddy / rTube;
          // Subtle molded plastic grain + smooth cylindrical curvature lighting
          const micro = (hash2(sx, sy) - 0.5) * 0.04;
          const depthShade = (rz / coilRad) * 0.24; // front coils vivid bright cyan, rear arcs deep royal blue!
          let v = 0.44 + depthShade + 0.34 * nz - 0.20 * nx - 0.26 * ny + micro;
          // Crisp glossy tubular specular ribbon down front arcs!
          if (nz > 0.80 && ny < 0.15) v += 0.22;
          baseBuf[idx] = pick(blue, v, sx, sy, 0.28);
        }
      }
    }
  }

  // Selective crisp outline around helical coil & internal overlap separation shadow
  const staticOut = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) {
        // Add subtle crisp 1px dark blue self-occlusion crease where front coil crosses over rear arc!
        let c = baseBuf[i];
        const z = zBuf[i];
        if (zBuf[i - 1] - z > 10 || zBuf[i + 1] - z > 10 || zBuf[i - S] - z > 10 || zBuf[i + S] - z > 10) {
          c = inkD;
        }
        staticOut[i] = c;
        continue;
      }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        staticOut[i] = y > 92 ? inkD : inkM;
      }
    }
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;
    // Gentle weightless vertical float + silky white specular ribbon racing smoothly end-to-end along spiral!
    const bobY = Math.round(Math.sin(ph) * 2.5);
    const glintU = (t / 48) * 1.35 - 0.18;

    for (let y = 10; y < S - 10; y++) {
      const dy = y + bobY;
      if (dy < 6 || dy >= S - 6) continue;
      const sr = y * S;
      const dr = dy * S;
      for (let x = 10; x < S - 10; x++) {
        const c = staticOut[sr + x];
        if (!c) continue;
        let col = c;
        if (frontMask[sr + x]) {
          const du = Math.abs(uBuf[sr + x] - glintU);
          if (du < 0.032) col = blue[9];
          else if (du < 0.068 && ((x + y) & 1) === 0) col = blue[8];
          else if (du < 0.095) col = blue[7];
        }
        out[dr + x] = col;
      }
    }

    // Crisp traveling twinkle star hugging the moving glossy reflection peak!
    if (glintU >= 0.05 && glintU <= 0.95) {
      const ang = glintU * totalTurns * Math.PI * 2 + 0.55;
      const s = (glintU - 0.5) * coilLen;
      const sx = Math.round(82 + s * ax + Math.cos(ang) * coilRad * px);
      const sy = Math.round(82 + s * ay + Math.cos(ang) * coilRad * py + bobY);
      if (Math.sin(ang) > 0 && sx > 14 && sx < S - 14 && sy > 14 && sy < S - 14) {
        for (let m = -4; m <= 4; m++) {
          const sc = Math.abs(m) <= 1 ? blue[9] : blue[7];
          out[sy * S + sx + m] = sc;
          out[(sy + m) * S + sx] = sc;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spiral_coil_binding_comb_hi;
},
function(){
const hand_shadow_bird_hi = (() => {
  // 両手で作る影絵の羽ばたく鳥　12fps・24コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const P = {
    outD: hex("#2d1418"), outM: hex("#4d2224"), outL: hex("#723730"),
    s0: hex("#632926"), s1: hex("#813830"), s2: hex("#9f4b39"),
    s3: hex("#bc6146"), s4: hex("#d47958"), s5: hex("#e6936e"),
    s6: hex("#f2ae86"), s7: hex("#f9c6a0"), s8: hex("#fde0c2"),
    r0: hex("#943435"), r1: hex("#b84b47"), r2: hex("#d8695f"), r3: hex("#eb8e7e"),
    n0: hex("#d9a998"), n1: hex("#f0cfc0"), n2: hex("#fff0e6"),
    sh0: hex("#2c1d24"), sh1: hex("#4a333c")
  };
  const skinRamp = [P.s0, P.s1, P.s2, P.s3, P.s4, P.s5, P.s6, P.s7, P.s8];
  const rosyRamp = [P.s0, P.r0, P.r1, P.r2, P.r3, P.s6, P.s7, P.s8];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const FRAMES = 24;
  const TAU = Math.PI * 2;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function shadeSkin(val, rosy, dither) {
    const ramp = rosy ? rosyRamp : skinRamp;
    const i = clamp(Math.floor(val * (ramp.length - 1) + (dither - 0.5) * 0.40), 0, ramp.length - 1);
    return ramp[i];
  }

  function capsuleDist(px, py, ax, ay, bx, by, ra, rb) {
    const pax = px - ax, pay = py - ay;
    const bax = bx - ax, bay = by - ay;
    const t = clamp((pax * bax + pay * bay) / (bax * bax + bay * bay || 1), 0, 1);
    const r = ra + (rb - ra) * t;
    const dx = px - (ax + bax * t), dy = py - (ay + bay * t);
    return { d: Math.hypot(dx, dy) - r, t, nx: dx / (r || 1), ny: dy / (r || 1) };
  }

  const occ = new Uint8Array(size * size);
  const colBuf = new Uint32Array(size * size);
  const zBuf = new Float32Array(size * size);

  // Precompute static noise lookup table once so frame rendering stays blazingly fast
  const noiseLUT = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      noiseLUT[y * size + x] = (smoothNoise(x * 0.16, y * 0.16) - 0.5) * 0.08;
    }
  }

  function renderCapsule(ax, ay, bx, by, ra, rb, zBase, isNail, c1Pos, c2Pos) {
    const pad = Math.max(ra, rb) + 2;
    const minX = Math.max(10, Math.floor(Math.min(ax, bx) - pad));
    const maxX = Math.min(size - 11, Math.ceil(Math.max(ax, bx) + pad));
    const minY = Math.max(10, Math.floor(Math.min(ay, by) - pad));
    const maxY = Math.min(size - 11, Math.ceil(Math.max(ay, by) + pad));
    const bax = bx - ax, bay = by - ay;
    const invLen2 = 1 / (bax * bax + bay * bay || 1);
    const dr = rb - ra;
    for (let y = minY; y <= maxY; y++) {
      const pay = y - ay;
      const row = y * size;
      const bRow = bayer[y & 3];
      for (let x = minX; x <= maxX; x++) {
        const pax = x - ax;
        const t = clamp((pax * bax + pay * bay) * invLen2, 0, 1);
        const r = ra + dr * t;
        const dx = x - (ax + bax * t);
        const dy = y - (ay + bay * t);
        const d2 = dx * dx + dy * dy;
        const r2Max = r * r;
        if (d2 > r2Max) continue;
        const invR = 1 / (r || 1);
        const nx = dx * invR, ny = dy * invR;
        const rNorm2 = d2 / (r2Max || 1);
        const nz = Math.sqrt(rNorm2 < 0.96 ? 1 - rNorm2 : 0.04);
        const depth = zBase + nz * 8;
        const idx = row + x;
        if (depth < zBuf[idx]) continue;
        zBuf[idx] = depth;
        occ[idx] = 1;
        const dither = bRow[x & 3] * 0.0625;
        let lit = clamp(0.46 + 0.34 * nz - 0.24 * ny - 0.16 * nx + noiseLUT[idx], 0, 1);
        if (rNorm2 > 0.72) lit -= 0.13;
        let rosy = t > 0.72;
        if (c1Pos >= 0) {
          const dc = Math.abs(t - c1Pos);
          if (dc < 0.032) lit -= 0.18 * (1 - dc * 31.25);
          else if (dc < 0.065 && ny < 0.1) { lit += 0.07 * (1 - (dc - 0.032) * 30.3); rosy = true; }
        }
        if (c2Pos >= 0) {
          const dc = Math.abs(t - c2Pos);
          if (dc < 0.032) lit -= 0.18 * (1 - dc * 31.25);
          else if (dc < 0.065 && ny < 0.1) { lit += 0.07 * (1 - (dc - 0.032) * 30.3); rosy = true; }
        }
        if (isNail && t > 0.78 && ny < 0.32 && rNorm2 < 0.76) {
          colBuf[idx] = lit > 0.72 ? P.n2 : lit > 0.50 ? P.n1 : P.n0;
        } else {
          colBuf[idx] = shadeSkin(lit, rosy && lit > 0.36 && lit < 0.85, dither);
        }
      }
    }
  }

  return function(frame = 0) {
    occ.fill(0);
    colBuf.fill(0);
    zBuf.fill(-999);
    data.fill(0);

    const f = ((frame % FRAMES) + FRAMES) % FRAMES;
    const phase = (f / FRAMES) * TAU;
    const bodyBob = Math.round(Math.sin(phase * 2) * 1.4 - Math.sin(phase) * 2.2);
    const cx = 82, cy = 86 + bodyBob;

    function drawWing(sgn) {
      const wristX = cx + sgn * 14;
      const wristY = cy + 6;
      const fingers = [
        { ang: -0.62, len: 39, ra: 8.2, rb: 6.0, z: 22, lag: 0.00 },
        { ang: -0.32, len: 42, ra: 8.0, rb: 5.8, z: 19, lag: 0.22 },
        { ang: -0.02, len: 38, ra: 7.5, rb: 5.4, z: 16, lag: 0.44 },
        { ang:  0.28, len: 31, ra: 6.9, rb: 5.0, z: 13, lag: 0.66 }
      ];
      for (let i = fingers.length - 1; i >= 0; i--) {
        const fg = fingers[i];
        const baseA = fg.ang + Math.sin(phase - fg.lag) * 0.24;
        const ax = wristX + sgn * 6;
        const ay = wristY - 7 + i * 7.2;
        const midX = ax + sgn * Math.cos(baseA) * fg.len * 0.56;
        const midY = ay + Math.sin(baseA) * fg.len * 0.56;
        const tipA = baseA + Math.sin(phase - fg.lag - 0.35) * 0.14;
        const tipX = midX + sgn * Math.cos(tipA) * fg.len * 0.45;
        const tipY = midY + Math.sin(tipA) * fg.len * 0.45;
        const rMid = (fg.ra + fg.rb) * 0.52;
        renderCapsule(ax, ay, midX, midY, fg.ra, rMid, fg.z, false, 0.65, -1);
        renderCapsule(midX, midY, tipX, tipY, rMid, fg.rb, fg.z + 0.1, true, 0.35, -1);
        for (let k = 0; k < 14; k++) {
          const u = k / 14;
          const sx = Math.round(ax + (midX - ax) * u);
          const sy = Math.round(ay + (midY - ay) * u + fg.ra * 0.80);
          const idx = sy * size + sx;
          if (sx > 8 && sx < size - 9 && sy > 8 && sy < size - 9 && occ[idx] && zBuf[idx] <= fg.z + 4) {
            colBuf[idx] = P.s1;
          }
        }
      }

      const palmX = cx + sgn * 13, palmY = cy + 5;
      const wX = cx + sgn * 10, wY = cy + 24;
      renderCapsule(palmX + sgn * 2, palmY - 3, wX, wY, 15.2, 12.6, sgn < 0 ? 30 : 28, false, 0.58, -1);

      const tx0 = cx + sgn * 15, ty0 = cy + 1;
      const tx1 = cx - sgn * 6, ty1 = cy - 16 + Math.sin(phase) * 1.1;
      renderCapsule(tx0, ty0, tx1, ty1, 9.8, 7.8, sgn < 0 ? 38 : 34, true, 0.46, -1);
    }

    drawWing(-1);
    drawWing(1);

    // Subtle soft palm heart-clasp crease between the two wrists
    for (let y = cy - 2; y <= cy + 26; y++) {
      const seamX = Math.round(cx + Math.sin((y - cy) * 0.14) * 2.0);
      const idx = y * size + seamX;
      if (occ[idx]) colBuf[idx] = P.s1;
    }

    // Soft cast shadow ellipse underneath wrists
    const shY = 128;
    for (let y = shY - 3; y <= shY + 4; y++) {
      for (let x = cx - 34; x <= cx + 34; x++) {
        const dx = (x - cx) / 34, dy = (y - shY) / 3.8;
        const d2 = dx * dx + dy * dy;
        if (d2 <= 1 && !occ[y * size + x]) {
          if (d2 < 0.58) colBuf[y * size + x] = P.sh0;
          else if ((x + y) % 2 === 0) colBuf[y * size + x] = P.sh1;
        }
      }
    }

    // Selective tinted warm espresso-plum outline
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (occ[i]) {
          data[i] = colBuf[i];
          continue;
        }
        if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > cy + 16 ? P.outD : y < cy - 12 ? P.outL : P.outM;
        } else if (colBuf[i]) {
          data[i] = colBuf[i];
        }
      }
    }
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!data[i] && y > cy + 18 && occ[i - size] && !occ[i + size]) data[i] = P.outD;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hand_shadow_bird_hi;
},
function(){
const vintage_mobile_coffee_van_hi = (() => {
  // 側面窓が開く水色の珈琲ワゴン車　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const P = {
    outD: hex("#1a2232"), outM: hex("#26364d"), outL: hex("#3b5570"),
    b0: hex("#1f5a75"), b1: hex("#2c7794"), b2: hex("#3e97b2"),
    b3: hex("#57b7cc"), b4: hex("#7cd2e0"), b5: hex("#a8e8f0"),
    c0: hex("#a89a82"), c1: hex("#cbbca2"), c2: hex("#e7dbc4"),
    c3: hex("#f7efe0"), c4: hex("#fffbf0"),
    r0: hex("#872d2d"), r1: hex("#ba413c"), r2: hex("#e36156"), r3: hex("#f78b7e"),
    w0: hex("#35241b"), w1: hex("#573828"), w2: hex("#805337"), w3: hex("#a8734d"),
    g0: hex("#274159"), g1: hex("#42698a"), g2: hex("#72a6c7"), g3: hex("#b7e1f2"), g4: hex("#ebf9ff"),
    t0: hex("#1d1e29"), t1: hex("#313445"), t2: hex("#4e5369"), t3: hex("#788099"),
    s0: hex("#7c8799"), s1: hex("#aeb9c9"), s2: hex("#dbe3ed"), s3: hex("#f5f8fc"),
    lit0: hex("#b86b24"), lit1: hex("#e89a38"), lit2: hex("#ffd166"), lit3: hex("#fff2b3"),
    cof0: hex("#3a2218"), cof1: hex("#613a26"), cof2: hex("#8c5636"),
    st0: hex("#b7dce8"), st1: hex("#def1f7"), st2: hex("#f7fdff"),
    sh0: hex("#232938"), sh1: hex("#3d465c")
  };
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const FRAMES = 48;
  const TAU = Math.PI * 2;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function put(buf, occ, x, y, col, markOcc) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= size - 2 || iy < 2 || iy >= size - 2) return;
    const idx = iy * size + ix;
    buf[idx] = col;
    if (markOcc) occ[idx] = 1;
  }
  function fillRect(buf, occ, x, y, w, h, fn) {
    const x0 = Math.max(2, Math.floor(x)), x1 = Math.min(size - 3, Math.floor(x + w - 1));
    const y0 = Math.max(2, Math.floor(y)), y1 = Math.min(size - 3, Math.floor(y + h - 1));
    for (let py = y0; py <= y1; py++) {
      for (let px = x0; px <= x1; px++) {
        const col = typeof fn === "function" ? fn(px, py) : fn;
        if (col) put(buf, occ, px, py, col, true);
      }
    }
  }
  function fillRoundRect(buf, occ, x, y, w, h, r, fn) {
    const x0 = Math.max(2, Math.floor(x)), x1 = Math.min(size - 3, Math.floor(x + w - 1));
    const y0 = Math.max(2, Math.floor(y)), y1 = Math.min(size - 3, Math.floor(y + h - 1));
    for (let py = y0; py <= y1; py++) {
      for (let px = x0; px <= x1; px++) {
        const cx = clamp(px, x + r, x + w - 1 - r);
        const cy = clamp(py, y + r, y + h - 1 - r);
        if ((px - cx) * (px - cx) + (py - cy) * (py - cy) <= r * r + 0.4) {
          const col = typeof fn === "function" ? fn(px, py) : fn;
          if (col) put(buf, occ, px, py, col, true);
        }
      }
    }
  }
  function fillEllipse(buf, occ, cx, cy, rx, ry, fn, markOcc = true) {
    const x0 = Math.max(2, Math.floor(cx - rx)), x1 = Math.min(size - 3, Math.ceil(cx + rx));
    const y0 = Math.max(2, Math.floor(cy - ry)), y1 = Math.min(size - 3, Math.ceil(cy + ry));
    for (let py = y0; py <= y1; py++) {
      for (let px = x0; px <= x1; px++) {
        const dx = (px - cx) / rx, dy = (py - cy) / ry;
        if (dx * dx + dy * dy <= 1.0) {
          const col = typeof fn === "function" ? fn(px, py, dx, dy) : fn;
          if (col) put(buf, occ, px, py, col, markOcc);
        }
      }
    }
  }

  // Build static van body onto a precomputed sprite + mask
  const vanBuf = new Uint32Array(size * size);
  const vanOcc = new Uint8Array(size * size);
  const bodyRamp = [P.b0, P.b1, P.b2, P.b3, P.b4, P.b5];
  const creamRamp = [P.c0, P.c1, P.c2, P.c3, P.c4];

  // Curved retro van silhouette: main box (x: 34..142, y: 66..126) + curved nose (x: 20..56, y: 88..126)
  fillRoundRect(vanBuf, vanOcc, 34, 65, 108, 60, 14, (x, y) => {
    const d = bayer[y & 3][x & 3] / 16;
    const grain = (hash2(x, y) - 0.5) * 0.04;
    // Upper cream half (y < 93)
    if (y < 91) {
      let v = 0.72 - ((y - 65) / 26) * 0.16 - (x > 125 ? 0.25 : 0) + grain;
      if (y < 70) v += 0.20;
      if (x < 40) v += 0.10;
      const idx = clamp(Math.floor(v * (creamRamp.length - 1) + (d - 0.5) * 0.35), 0, creamRamp.length - 1);
      return creamRamp[idx];
    }
    // Lower vintage sky-blue body
    let v = 0.68 - ((y - 91) / 34) * 0.42 + grain;
    if (y >= 91 && y <= 93) return y === 92 ? P.s3 : P.s1; // chrome beltline trim
    if (y === 116 || y === 117) return y === 116 ? P.c3 : P.c1; // retro lower pinstripe
    if (x > 130) v -= 0.22;
    if (x < 46) v += 0.10;
    const idx = clamp(Math.floor(v * (bodyRamp.length - 1) + (d - 0.5) * 0.42), 0, bodyRamp.length - 1);
    return bodyRamp[idx];
  });

  // Roof vent curved cap along top edge
  fillRoundRect(vanBuf, vanOcc, 45, 61, 86, 8, 4, (x, y) => {
    if (y < 64) return P.c4;
    return y < 67 ? P.c2 : P.c1;
  });

  // Curved vintage front hood & sloped nose (left side)
  fillRoundRect(vanBuf, vanOcc, 19, 92, 34, 33, 12, (x, y) => {
    const d = bayer[y & 3][x & 3] / 16;
    if (y === 92 || y === 93) return P.b5;
    let v = 0.78 - ((y - 92) / 33) * 0.48 - (x < 24 ? 0.18 : 0);
    const idx = clamp(Math.floor(v * (bodyRamp.length - 1) + (d - 0.5) * 0.38), 0, bodyRamp.length - 1);
    return bodyRamp[idx];
  });
  // Sloped windshield fairing bridge
  for (let y = 72; y <= 94; y++) {
    const leftEdge = Math.floor(39 - (y - 72) * 0.52);
    for (let x = leftEdge; x <= 44; x++) {
      put(vanBuf, vanOcc, x, y, y < 78 ? P.c3 : y < 90 ? P.b4 : P.b3, true);
    }
  }

  // Windshield cab glass + driver pane
  for (let y = 73; y <= 90; y++) {
    const xL = Math.floor(40 - (y - 73) * 0.50);
    const xR = 56;
    for (let x = xL; x <= xR; x++) {
      if (x === xL || x === xR || y === 73 || y === 90) {
        put(vanBuf, vanOcc, x, y, P.outM, true);
      } else {
        const diag = (x + y * 0.8) % 14;
        const c = diag < 3 ? P.g3 : diag < 4 ? P.g4 : y > 84 ? P.g0 : P.g1;
        put(vanBuf, vanOcc, x, y, c, true);
      }
    }
  }
  // Cab side glass + mirror
  fillRoundRect(vanBuf, vanOcc, 58, 74, 15, 16, 3, (x, y) => {
    if (x === 58 || x === 72 || y === 74 || y === 89) return P.outM;
    return (x + y) % 11 < 2 ? P.g3 : y > 83 ? P.g0 : P.g2;
  });
  // Driver door panel seam & handle
  for (let y = 93; y <= 119; y++) put(vanBuf, vanOcc, 72, y, P.b0, true);
  fillRect(vanBuf, vanOcc, 67, 98, 4, 2, P.s3);

  // Cute round side mirror
  fillEllipse(vanBuf, vanOcc, 55, 86, 3, 3.5, (x, y) => (x < 55 && y < 86 ? P.s3 : P.s1));
  put(vanBuf, vanOcc, 57, 89, P.outM, true);

  // Front grille vents, chrome headlight & bumper
  fillEllipse(vanBuf, vanOcc, 22, 107, 4.5, 5.5, (x, y, dx, dy) => {
    if (dx * dx + dy * dy > 0.65) return P.s1;
    return dx < 0 && dy < 0 ? P.lit3 : P.lit2;
  });
  for (let gy = 104; gy <= 114; gy += 3) {
    fillRect(vanBuf, vanOcc, 19, gy, 5, 1, P.b0);
  }
  fillRoundRect(vanBuf, vanOcc, 15, 118, 12, 7, 3, (x, y) => (y < 120 ? P.s3 : y < 123 ? P.s1 : P.s0));
  // Rear bumper
  fillRoundRect(vanBuf, vanOcc, 138, 117, 7, 7, 2, (x, y) => (y < 119 ? P.s3 : P.s1));
  // Rear red tail light
  fillRoundRect(vanBuf, vanOcc, 140, 101, 4, 8, 1, (x, y) => (y < 104 ? P.r3 : P.r1));

  // Open side serving hatch interior (x: 78..129, y: 74..98)
  fillRoundRect(vanBuf, vanOcc, 78, 74, 52, 24, 3, (x, y) => {
    if (x === 78 || x === 129 || y === 74 || y === 97) return P.outM;
    // Warm recessed cafe interior
    const v = 1 - (y - 74) / 24;
    if (y > 88) return y === 89 ? P.w3 : P.w1; // wooden counter depth
    return v > 0.55 ? P.w0 : P.w1;
  });
  // Warm interior hanging shelf & mini menu board
  fillRect(vanBuf, vanOcc, 83, 78, 13, 8, (x, y) => (x === 83 || x === 95 || y === 78 || y === 85 ? P.w3 : P.t0));
  fillRect(vanBuf, vanOcc, 85, 80, 9, 1, P.c3);
  fillRect(vanBuf, vanOcc, 85, 82, 6, 1, P.lit2);
  // Espresso machine on right inside counter
  fillRoundRect(vanBuf, vanOcc, 109, 79, 15, 13, 2, (x, y) => {
    if (y < 82) return P.s3;
    if (y < 87) return x < 115 ? P.s2 : P.s1;
    return P.s0;
  });
  fillRect(vanBuf, vanOcc, 111, 86, 4, 3, P.t0);
  // Coffee cup sitting on interior counter
  fillRoundRect(vanBuf, vanOcc, 92, 86, 7, 6, 1, (x, y) => (x < 95 ? P.c4 : P.c2));
  put(vanBuf, vanOcc, 99, 88, P.c2, true);
  put(vanBuf, vanOcc, 99, 89, P.c1, true);
  // Serving shelf ledge sticking outward
  fillRoundRect(vanBuf, vanOcc, 76, 95, 56, 4, 1, (x, y) => (y === 95 ? P.w3 : y === 96 ? P.w2 : P.w0));

  // Subtle decorative emblem on van side panel (coffee bean)
  fillEllipse(vanBuf, vanOcc, 104, 107, 14, 7, (x, y, dx, dy) => (dx * dx + dy * dy > 0.72 ? P.c3 : P.b2));
  fillEllipse(vanBuf, vanOcc, 104, 107, 4.5, 3, (x, y) => (x + y) % 7 === 0 ? P.cof2 : P.cof0);

  // Tilted hinged hatch / striped cafe awning overhanging the counter
  for (let x = 75; x <= 132; x++) {
    const stripe = Math.floor((x - 75) / 6) % 2 === 0;
    for (let y = 69; y <= 76; y++) {
      const wave = y === 76 && (x - 75) % 6 >= 1 && (x - 75) % 6 <= 4 ? 1 : 0;
      const py = y + wave;
      if (y === 76 && !wave) continue;
      let col;
      if (stripe) col = y < 72 ? P.r3 : y < 75 ? P.r1 : P.r0;
      else col = y < 72 ? P.c4 : y < 75 ? P.c3 : P.c1;
      put(vanBuf, vanOcc, x, py, col, true);
    }
  }
  // Hatch lift struts
  for (let i = 0; i < 6; i++) {
    put(vanBuf, vanOcc, 79, 77 + i, P.s1, true);
    put(vanBuf, vanOcc, 128, 77 + i, P.s1, true);
  }

  // Giant charming coffee cup roof sign (saucer + plump cup + handle)
  fillEllipse(vanBuf, vanOcc, 103, 60, 21, 3.5, (x, y, dx, dy) => (dy < 0 ? P.c4 : P.c1));
  fillRect(vanBuf, vanOcc, 94, 57, 18, 4, P.s1); // metal mounting bracket
  fillRoundRect(vanBuf, vanOcc, 87, 39, 32, 20, 6, (x, y) => {
    if (y < 42) return P.cof1;
    const d = bayer[y & 3][x & 3] / 16;
    const v = 0.85 - Math.abs(x - 98) / 26 * 0.45 - (y > 53 ? 0.2 : 0);
    return creamRamp[clamp(Math.floor(v * 4 + (d - 0.5) * 0.3), 0, 4)];
  });
  // Dark coffee liquid ellipse inside rim
  fillEllipse(vanBuf, vanOcc, 103, 40, 14, 3.2, (x, y, dx, dy) => (dx < -0.2 ? P.cof2 : P.cof0));
  // Cup handle on right
  fillEllipse(vanBuf, vanOcc, 120, 49, 6, 7, (x, y, dx, dy) => {
    const r2 = dx * dx + dy * dy;
    if (r2 < 0.30) return 0;
    return dy < 0 ? P.c4 : P.c1;
  });
  // Tiny cup emblem heart/bean
  fillEllipse(vanBuf, vanOcc, 103, 49, 5, 4, (x, y) => P.b3);
  fillEllipse(vanBuf, vanOcc, 103, 49, 2.5, 2, (x, y) => P.c4);

  // Wheel arches carved out & plump tires
  const wheels = [46, 118];
  for (const wx of wheels) {
    fillEllipse(vanBuf, vanOcc, wx, 125, 14, 14, (x, y, dx, dy) => {
      const r2 = dx * dx + dy * dy;
      if (r2 > 0.90) return P.t0;
      if (r2 > 0.56) return dy < -0.2 ? P.t2 : P.t1;
      if (r2 > 0.42) return P.c3; // whitewall ring
      if (r2 > 0.22) return dy < 0 ? P.s3 : P.s1;
      return dx < 0 && dy < 0 ? P.s3 : P.s0;
    });
  }

  // Selective tinted outline for static van
  const baseOut = new Uint32Array(size * size);
  const baseOcc = new Uint8Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (vanOcc[i]) {
        baseOut[i] = vanBuf[i];
        baseOcc[i] = 1;
        continue;
      }
      if (vanOcc[i - 1] || vanOcc[i + 1] || vanOcc[i - size] || vanOcc[i + size]) {
        baseOut[i] = y > 116 ? P.outD : y < 56 ? P.outL : P.outM;
        baseOcc[i] = 2;
      }
    }
  }
  for (let y = 2; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (!baseOut[i] && y > 120 && vanOcc[i - size] && !vanOcc[i + size]) {
        baseOut[i] = P.outD;
        baseOcc[i] = 2;
      }
    }
  }

  // Precompute ground shadow
  const shBuf = new Uint32Array(size * size);
  for (let y = 136; y <= 144; y++) {
    for (let x = 22; x <= 142; x++) {
      const dx = (x - 82) / 60, dy = (y - 140) / 4;
      const d2 = dx * dx + dy * dy;
      if (d2 <= 1) shBuf[y * size + x] = d2 < 0.65 ? P.sh0 : ((x + y) % 2 === 0 ? P.sh1 : 0);
    }
  }

  return function(frame = 0) {
    data.set(shBuf);
    const f = ((frame % FRAMES) + FRAMES) % FRAMES;
    const t = f / FRAMES;
    const bob = Math.sin(t * TAU * 2) > 0.65 ? -1 : 0;

    // Copy van with subtle idle bounce (wheels stay grounded!)
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        const c = baseOut[i];
        if (!c) continue;
        // Keep bottom tires solidly grounded
        const isWheelZone = y >= 122 && ((Math.abs(x - 46) <= 15) || (Math.abs(x - 118) <= 15));
        const ny = isWheelZone ? y : y + bob;
        if (ny >= 2 && ny < size - 2) data[ny * size + x] = c;
      }
    }

    // Subtle animated cafe interior warm lamp glow + hubcap sparkle
    const glowPhase = Math.sin(t * TAU * 2) * 0.5 + 0.5;
    if (glowPhase > 0.45) {
      const ly = 77 + bob;
      for (let lx = 100; lx <= 104; lx++) data[ly * size + lx] = glowPhase > 0.78 ? P.lit3 : P.lit2;
    }
    const sheenX = 36 + Math.floor(t * 96);
    if (sheenX > 36 && sheenX < 130) {
      const sy = 92 + bob;
      if (data[sy * size + sheenX] === P.s3) {
        data[(sy - 1) * size + sheenX] = P.c4;
        data[sy * size + Math.min(130, sheenX + 1)] = P.c4;
      }
    }

    // Soft curling aromatic steam rising cleanly from roof coffee cup (y: 16..38)
    for (let s = 0; s < 3; s++) {
      const sp = (t + s / 3) % 1;
      const baseX = 94 + s * 9;
      for (let seg = 0; seg < 10; seg++) {
        const prog = seg / 9;
        const p2 = (sp + prog * 0.25) % 1;
        const sy = Math.round(37 - p2 * 21);
        if (sy < 15 || sy > 37) continue;
        const sx = Math.round(baseX + Math.sin(p2 * TAU * 1.4 + s * 2.1) * 4.5);
        const rad = p2 < 0.35 ? 2 : p2 < 0.75 ? 1 : 0;
        const col = p2 < 0.3 ? P.st2 : p2 < 0.7 ? P.st1 : P.st0;
        for (let oy = -rad; oy <= rad; oy++) {
          for (let ox = -rad; ox <= rad; ox++) {
            if (ox * ox + oy * oy <= rad * rad + 0.5) {
              const px = sx + ox, py = sy + oy;
              if (px >= 12 && px < size - 12 && py >= 15 && py < 39) {
                data[py * size + px] = col;
              }
            }
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return vintage_mobile_coffee_van_hi;
},
function(){
const plaza_misting_arch_gate_hi = (() => {
  // 涼しい霧が舞う公園のミスト門　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const P = {
    outD: hex("#172433"), outM: hex("#223a52"), outL: hex("#355c7a"),
    p0: hex("#1b4c6b"), p1: hex("#296c91"), p2: hex("#3d8fb5"),
    p3: hex("#5fb5d4"), p4: hex("#8cd6ea"), p5: hex("#c2eef7"), p6: hex("#ebfcff"),
    s0: hex("#252d3d"), s1: hex("#3b465c"), s2: hex("#56647d"), s3: hex("#7c8ba3"), s4: hex("#aebcce"),
    b0: hex("#6e481a"), b1: hex("#a67128"), b2: hex("#d9a343"), b3: hex("#fae07a"),
    led0: hex("#103c5e"), led1: hex("#2275a8"), led2: hex("#4ec6ed"), led3: hex("#a3f0ff"), led4: hex("#f0fdff"),
    m0: hex("#7fc7e0"), m1: hex("#b7e6f5"), m2: hex("#e1f6fc"), m3: hex("#ffffff"),
    sh0: hex("#1e2736"), sh1: hex("#344054")
  };
  const pipeRamp = [P.p0, P.p1, P.p2, P.p3, P.p4, P.p5, P.p6];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const FRAMES = 48;
  const TAU = Math.PI * 2;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const archBuf = new Uint32Array(size * size);
  const archOcc = new Uint8Array(size * size);
  const cx = 82, cy = 86;
  const archR = 49;
  const legTopY = 86, legBotY = 128;

  // Compute signed distance to inverted U-arch centerline
  function archDist(x, y) {
    if (y <= legTopY) {
      const dx = x - cx, dy = y - legTopY;
      const r = Math.hypot(dx, dy);
      return { d: Math.abs(r - archR), nx: (r - archR) * (dx / (r || 1)), ny: (r - archR) * (dy / (r || 1)), ang: Math.atan2(dy, dx), isTop: true };
    }
    if (y <= legBotY) {
      const dL = Math.abs(x - (cx - archR));
      const dR = Math.abs(x - (cx + archR));
      const isLeft = dL <= dR;
      const dx = x - (cx + (isLeft ? -archR : archR));
      return { d: Math.abs(dx), nx: dx, ny: 0, ang: isLeft ? Math.PI : 0, isTop: false };
    }
    return { d: 999, nx: 0, ny: 0, ang: 0, isTop: false };
  }

  // Main painted tubular steel arch
  const tubeR = 6.8;
  for (let y = 26; y <= legBotY + 2; y++) {
    for (let x = 22; x <= 142; x++) {
      const info = archDist(x, y);
      if (info.d > tubeR) continue;
      const idx = y * size + x;
      archOcc[idx] = 1;
      const dither = bayer[y & 3][x & 3] / 16;
      // Cylindrical lighting normalized across tube cross-section
      const u = clamp((info.nx / tubeR), -1, 1);
      const v = clamp((info.ny / tubeR), -1, 1);
      const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, (info.d * info.d) / (tubeR * tubeR))));
      let lit = clamp(0.45 + 0.42 * nz - 0.18 * u - 0.25 * v, 0, 1);
      // Anisotropic specular streak near lit outer face
      if (nz > 0.72 && (u < -0.15 || v < -0.25)) lit += 0.14;
      // Dark bolt ring joints along arch curve
      if (info.isTop) {
        const deg = Math.round((-info.ang * 180) / Math.PI);
        if (Math.abs(deg - 38) < 2.2 || Math.abs(deg - 142) < 2.2 || Math.abs(deg - 66) < 2 || Math.abs(deg - 114) < 2) {
          lit -= 0.34;
        }
      } else if (Math.abs(y - 102) < 2) {
        lit -= 0.30;
      }
      archBuf[idx] = pipeRamp[clamp(Math.floor(lit * (pipeRamp.length - 1) + (dither - 0.5) * 0.40), 0, pipeRamp.length - 1)];
    }
  }

  // Stepped collar flanges at leg mid-joints & arch elbows
  const collars = [
    { x: cx - archR, y: 102, w: 17, h: 6 },
    { x: cx + archR, y: 102, w: 17, h: 6 }
  ];
  for (const c of collars) {
    for (let y = c.y - 3; y <= c.y + 3; y++) {
      for (let x = Math.round(c.x - c.w / 2); x <= Math.round(c.x + c.w / 2); x++) {
        const idx = y * size + x;
        archOcc[idx] = 1;
        const lit = y < c.y ? 0.8 : y === c.y ? 0.5 : 0.2;
        archBuf[idx] = lit > 0.7 ? P.s4 : lit > 0.4 ? P.s2 : P.s0;
      }
    }
  }

  // Inner brass misting nozzles protruding inward along arch curve
  const nozzles = [];
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI + (i / 8) * Math.PI; // PI -> 2PI (top arc)
    const nx = cx + Math.cos(a) * (archR - tubeR - 1.5);
    const ny = legTopY + Math.sin(a) * (archR - tubeR - 1.5);
    const dx = -Math.cos(a), dy = -Math.sin(a);
    nozzles.push({ x: nx + dx * 2.5, y: ny + dy * 2.5, dx, dy });
    for (let r = -2; r <= 2; r++) {
      for (let s = -2; s <= 2; s++) {
        if (r * r + s * s <= 5) {
          const px = Math.round(nx + r), py = Math.round(ny + s);
          const idx = py * size + px;
          archOcc[idx] = 1;
          archBuf[idx] = (r + s < 0) ? P.b3 : (r + s < 2) ? P.b2 : P.b0;
        }
      }
    }
  }
  // Two side leg nozzles
  for (const sx of [-1, 1]) {
    for (const ny of [100, 114]) {
      const nx = cx + sx * (archR - tubeR - 1.5);
      nozzles.push({ x: nx - sx * 2.5, y: ny, dx: -sx, dy: 0.25 });
      for (let r = -2; r <= 2; r++) {
        for (let s = -1; s <= 1; s++) {
          const px = Math.round(nx + r), py = Math.round(ny + s);
          archOcc[py * size + px] = 1;
          archBuf[py * size + px] = s < 0 ? P.b3 : s === 0 ? P.b2 : P.b0;
        }
      }
    }
  }

  // Heavy cast-iron bolted base pedestals (left & right)
  for (const bx of [cx - archR, cx + archR]) {
    for (let y = 123; y <= 141; y++) {
      const halfW = y < 127 ? 10 : y < 134 ? 13 : 16;
      for (let x = Math.round(bx - halfW); x <= Math.round(bx + halfW); x++) {
        const idx = y * size + x;
        archOcc[idx] = 1;
        const relX = (x - bx) / halfW;
        let col;
        if (y === 123 || y === 134) col = P.s4;
        else if (y > 138) col = P.s0;
        else if (relX < -0.3) col = P.s3;
        else if (relX < 0.35) col = P.s2;
        else col = P.s1;
        archBuf[idx] = col;
      }
    }
    // Corner anchor bolts
    for (const ox of [-11, 11]) {
      archBuf[136 * size + (bx + ox)] = P.s4;
      archBuf[137 * size + (bx + ox)] = P.s0;
    }
  }

  // Top mounted digital mist indicator panel box
  for (let y = 21; y <= 41; y++) {
    for (let x = cx - 15; x <= cx + 15; x++) {
      const dC = (Math.abs(x - cx) > 12 && (y < 24 || y > 38));
      if (dC) continue;
      const idx = y * size + x;
      archOcc[idx] = 1;
      const isBezel = x <= cx - 12 || x >= cx + 12 || y <= 23 || y >= 39;
      if (isBezel) {
        archBuf[idx] = y < 25 ? P.s4 : y > 38 ? P.s0 : P.s2;
      } else {
        archBuf[idx] = y < 27 ? P.led2 : P.led1;
      }
    }
  }

  // Ground contact shadows under pedestals
  const shBuf = new Uint32Array(size * size);
  for (const bx of [cx - archR, cx + archR]) {
    for (let y = 139; y <= 145; y++) {
      for (let x = bx - 20; x <= bx + 20; x++) {
        const dx = (x - bx) / 20, dy = (y - 142) / 3.2;
        const d2 = dx * dx + dy * dy;
        if (d2 <= 1) shBuf[y * size + x] = d2 < 0.62 ? P.sh0 : ((x + y) % 2 === 0 ? P.sh1 : 0);
      }
    }
  }

  // Selective tinted outline
  const baseOut = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (archOcc[i]) {
        baseOut[i] = archBuf[i];
        continue;
      }
      if (archOcc[i - 1] || archOcc[i + 1] || archOcc[i - size] || archOcc[i + size]) {
        baseOut[i] = y > 122 ? P.outD : y < 56 ? P.outL : P.outM;
      }
    }
  }
  for (let y = 2; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (!baseOut[i] && y > 130 && archOcc[i - size] && !archOcc[i + size]) baseOut[i] = P.outD;
    }
  }

  // Precompute deterministic mist particles streaming from each nozzle
  const drops = [];
  for (let n = 0; n < nozzles.length; n++) {
    const nz = nozzles[n];
    for (let k = 0; k < 4; k++) {
      const r1 = hash2(n * 17 + k, 3);
      const r2 = hash2(n * 23 + k, 11);
      drops.push({
        ox: nz.x, oy: nz.y,
        vx: nz.dx * (18 + r1 * 20) + (r2 - 0.5) * 14,
        vy: nz.dy * (8 + r2 * 14) + 26 + r1 * 28,
        phase: (r1 + k * 0.25) % 1,
        big: r2 > 0.62
      });
    }
  }

  return function(frame = 0) {
    data.set(shBuf);
    for (let i = 0; i < size * size; i++) {
      if (baseOut[i]) data[i] = baseOut[i];
    }

    const f = ((frame % FRAMES) + FRAMES) % FRAMES;
    const t = f / FRAMES;
    const pulse = Math.sin(t * TAU * 2) * 0.5 + 0.5;

    // Animated LED snowflake / mist icon on top sign
    const ledCol = pulse > 0.55 ? P.led4 : P.led3;
    const dimCol = P.led2;
    const midY = 31;
    for (let oy = -4; oy <= 4; oy++) data[(midY + oy) * size + cx] = ledCol;
    for (let ox = -5; ox <= 5; ox++) data[midY * size + (cx + ox)] = ledCol;
    for (let d = -3; d <= 3; d++) {
      data[(midY + d) * size + (cx + d)] = dimCol;
      data[(midY + d) * size + (cx - d)] = dimCol;
    }
    data[(midY - 3) * size + (cx - 1)] = P.led4;
    data[(midY - 3) * size + (cx + 1)] = P.led4;

    // Fine crisp white/ice-blue mist spray showering generously inside arch
    for (let i = 0; i < drops.length; i++) {
      const dr = drops[i];
      const u = (dr.phase + t) % 1;
      const sx = Math.round(dr.ox + dr.vx * u + Math.sin(u * TAU + i) * 3);
      const sy = Math.round(dr.oy + dr.vy * u + u * u * 18);
      if (sx < cx - archR + 9 || sx > cx + archR - 9 || sy < 42 || sy > 136) continue;
      if (archOcc[sy * size + sx]) continue;
      const col = u < 0.30 ? P.m3 : u < 0.65 ? P.m2 : u < 0.88 ? P.m1 : P.m0;
      data[sy * size + sx] = col;
      if (u < 0.70) {
        if (sx + 1 < size - 6 && !archOcc[sy * size + sx + 1]) data[sy * size + sx + 1] = u < 0.35 ? P.m3 : P.m2;
        if (sy + 1 < size - 6 && !archOcc[(sy + 1) * size + sx]) data[(sy + 1) * size + sx] = P.m2;
        if (dr.big && u < 0.40 && sx - 1 > 6 && !archOcc[sy * size + sx - 1]) data[sy * size + sx - 1] = P.m3;
      }
    }

    // Extra delicate ambient floating mist shimmer sparkles inside arch zone
    for (let s = 0; s < 14; s++) {
      const rx = hash2(s, 71);
      const ry = hash2(s, 97);
      const u = (rx + t) % 1;
      const px = Math.round(cx + (rx - 0.5) * 62 + Math.sin(t * TAU + s * 1.9) * 4);
      const py = Math.round(52 + ((ry + u) % 1) * 78);
      if (archOcc[py * size + px]) continue;
      const col = (s + Math.floor(f / 4)) % 3 === 0 ? P.m3 : P.m1;
      data[py * size + px] = col;
      if ((s + f) % 5 === 0) {
        data[(py - 1) * size + px] = P.m2;
        data[(py + 1) * size + px] = P.m2;
        data[py * size + (px - 1)] = P.m2;
        data[py * size + (px + 1)] = P.m2;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return plaza_misting_arch_gate_hi;
},
function(){
const electric_soup_blender_hi = (() => {
  // 加熱調理するスリムスープ家電　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const P = {
    outD: hex("#1d2330"), outM: hex("#313c52"), outL: hex("#52617a"),
    w0: hex("#8c96a8"), w1: hex("#b3bdcc"), w2: hex("#d3dbe6"), w3: hex("#ebf0f7"), w4: hex("#fafcff"),
    m0: hex("#3d4657"), m1: hex("#5d687d"), m2: hex("#8591a8"), m3: hex("#b6c1d4"), m4: hex("#e1e8f2"),
    d0: hex("#1c1f29"), d1: hex("#2d3140"), d2: hex("#454b5e"), d3: hex("#636b82"),
    b0: hex("#0e4170"), b1: hex("#1a6ec2"), b2: hex("#42a6ff"), b3: hex("#99e3ff"), b4: hex("#ebf9ff"),
    st0: hex("#c5d9e6"), st1: hex("#e3f0f7"), st2: hex("#ffffff"),
    sh0: hex("#202633"), sh1: hex("#384154")
  };
  const whiteRamp = [P.w0, P.w1, P.w2, P.w3, P.w4];
  const steelRamp = [P.m0, P.m1, P.m2, P.m3, P.m4];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const FRAMES = 48;
  const TAU = Math.PI * 2;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const bodyBuf = new Uint32Array(size * size);
  const bodyOcc = new Uint8Array(size * size);
  const cx = 77;

  // Tapered main cylinder + sculpted spout + handle + lid
  for (let y = 34; y <= 140; y++) {
    // Spout extends gently upper-left between y=50..68
    let leftX, rightX;
    if (y < 41) {
      // Domed lid handle / cap
      const u = (41 - y) / 7;
      const hw = Math.round(11 * Math.sqrt(Math.max(0, 1 - u * u)));
      leftX = cx - hw; rightX = cx + hw;
    } else if (y < 52) {
      // Curved brushed-steel / dark lid dome
      const u = (52 - y) / 11;
      const hw = Math.round(28 - 4 * u * u);
      leftX = cx - hw; rightX = cx + hw;
    } else if (y < 126) {
      // Tall gently tapered kettle carafe
      const p = (y - 52) / 74;
      const hw = Math.round(28 + p * 3.5);
      const spout = y >= 52 && y <= 70 ? Math.round(Math.max(0, 1 - (y - 52) / 18) * 11) : 0;
      leftX = cx - hw - spout;
      rightX = cx + hw;
    } else {
      // Chunky dark rounded heater base
      const p = (y - 126) / 14;
      const hw = Math.round(32 - (p > 0.72 ? (p - 0.72) * 14 : 0));
      leftX = cx - hw; rightX = cx + hw;
    }

    for (let x = leftX; x <= rightX; x++) {
      const idx = y * size + x;
      bodyOcc[idx] = 1;
      const d = bayer[y & 3][x & 3] / 16;
      const cylPos = clamp((x - cx) / 30, -1, 1);
      // Anisotropic cylindrical light: strong crisp highlight left-center, soft cool shadow right
      let lit = 0.56 - cylPos * 0.34 + Math.exp(-Math.pow((cylPos + 0.42) * 3.2, 2)) * 0.40;
      const brush = (hash2(x, y >> 1) - 0.5) * 0.06;

      if (y < 41) {
        // Lid vent knob
        bodyBuf[idx] = y < 37 ? P.m4 : cylPos < 0 ? P.m3 : P.m1;
      } else if (y < 52) {
        // Dark collar & steel lid edge
        if (y >= 49) bodyBuf[idx] = steelRamp[clamp(Math.floor((lit * 0.9) * 4 + (d - 0.5) * 0.4), 0, 4)];
        else bodyBuf[idx] = cylPos < -0.25 ? P.d3 : cylPos < 0.35 ? P.d1 : P.d0;
      } else if (y < 126) {
        // Brushed stainless steel accent collar & bottom trim ring
        const isSteelBand = (y >= 52 && y <= 55) || (y >= 114 && y <= 125);
        if (isSteelBand) {
          let sv = clamp(lit + brush * 1.4 - (y === 114 || y === 55 ? 0.14 : 0), 0, 1);
          if (y === 115) sv += 0.12;
          bodyBuf[idx] = steelRamp[clamp(Math.floor(sv * 4 + (d - 0.5) * 0.4), 0, 4)];
        } else {
          // Glossy white porcelain enamel carafe with subtle vertical micro-highlight
          let wv = clamp(lit + brush * 0.6, 0, 1);
          if (x < cx - 28) wv += 0.06; // lit pouring spout tip
          // Subtle recessed shadow seam along carafe back edge
          if (y >= 62 && y <= 106 && Math.abs(x - (cx - 19)) === 0) wv -= 0.18;
          // Recessed indicator LED housing bezel
          if (x >= cx - 12 && x <= cx + 12 && y >= 64 && y <= 76) {
            if (x === cx - 12 || x === cx + 12 || y === 64 || y === 76) bodyBuf[idx] = P.m1;
            else bodyBuf[idx] = y < 68 ? P.d1 : P.d0;
            continue;
          }
          // Subtle vertical volume gauge / emblem dots
          if (y >= 88 && y <= 104 && Math.abs(x - (cx - 12)) <= 1) {
            bodyBuf[idx] = y % 4 === 0 ? P.m2 : P.w2;
            continue;
          }
          // Tiny power pip button below screen
          if (y >= 80 && y <= 83 && Math.abs(x - cx) <= 2) {
            bodyBuf[idx] = P.m2;
            continue;
          }
          bodyBuf[idx] = whiteRamp[clamp(Math.floor(wv * 4 + (d - 0.5) * 0.36), 0, 4)];
        }
      } else {
        // Matte charcoal heater base with chamfered upper highlight & bottom foot pads
        if (y === 126) bodyBuf[idx] = P.d3;
        else if (y > 136 && Math.abs(x - cx) < 16) bodyBuf[idx] = P.d0;
        else bodyBuf[idx] = cylPos < -0.25 ? P.d2 : cylPos < 0.35 ? P.d1 : P.d0;
      }
    }
  }

  // Ergonomic curved white & dark handle attached to right side
  for (let y = 58; y <= 118; y++) {
    const p = (y - 58) / 60;
    const outerX = cx + 31 + Math.round(16 + Math.sin(p * Math.PI) * 5);
    const innerX = y < 68 || y > 108 ? cx + 29 : cx + 39;
    for (let x = cx + 29; x <= outerX; x++) {
      if (x < innerX && y >= 68 && y <= 108) continue;
      const idx = y * size + x;
      bodyOcc[idx] = 1;
      if (y < 68 || y > 108) {
        bodyBuf[idx] = y < 62 ? P.d3 : x > outerX - 3 ? P.d1 : P.d2;
      } else {
        const u = (x - innerX) / Math.max(1, outerX - innerX);
        bodyBuf[idx] = u < 0.25 ? P.d1 : u < 0.65 ? P.w3 : u < 0.85 ? P.w4 : P.w1;
      }
    }
  }

  // Selective tinted outline
  const baseOut = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (bodyOcc[i]) {
        baseOut[i] = bodyBuf[i];
        continue;
      }
      if (bodyOcc[i - 1] || bodyOcc[i + 1] || bodyOcc[i - size] || bodyOcc[i + size]) {
        baseOut[i] = y > 120 ? P.outD : y < 56 ? P.outL : P.outM;
      }
    }
  }
  for (let y = 2; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (!baseOut[i] && y > 126 && bodyOcc[i - size] && !bodyOcc[i + size]) baseOut[i] = P.outD;
    }
  }

  // Soft ground shadow
  const shBuf = new Uint32Array(size * size);
  for (let y = 138; y <= 145; y++) {
    for (let x = cx - 38; x <= cx + 40; x++) {
      const dx = (x - (cx + 1)) / 39, dy = (y - 141.5) / 3.5;
      const d2 = dx * dx + dy * dy;
      if (d2 <= 1) shBuf[y * size + x] = d2 < 0.62 ? P.sh0 : ((x + y) % 2 === 0 ? P.sh1 : 0);
    }
  }

  return function(frame = 0) {
    data.set(shBuf);
    const f = ((frame % FRAMES) + FRAMES) % FRAMES;
    const t = f / FRAMES;
    // Active blending micro-vibration bursts!
    const active = Math.sin(t * TAU * 2) > -0.15;
    const jx = active ? ((f % 4 === 0) ? 1 : (f % 4 === 2) ? -1 : 0) : 0;
    const jy = active && (f % 3 === 0) ? -1 : 0;

    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const c = baseOut[y * size + x];
        if (!c) continue;
        const nx = x + jx;
        const ny = y >= 134 ? y : y + jy;
        if (nx >= 2 && nx < size - 2 && ny >= 2 && ny < size - 2) {
          data[ny * size + nx] = c;
        }
      }
    }

    // Animated bright blue LED display screen inside control panel
    const pulse = 0.5 + 0.5 * Math.sin(t * TAU * 3);
    const glow = pulse > 0.6 ? P.b4 : pulse > 0.25 ? P.b3 : P.b2;
    const sy0 = 66 + jy, sx0 = cx - 9 + jx;
    for (let y = sy0; y <= sy0 + 7; y++) {
      for (let x = sx0; x <= sx0 + 18; x++) {
        data[y * size + x] = (x === sx0 || x === sx0 + 18 || y === sy0 || y === sy0 + 7) ? P.b0 : P.b1;
      }
    }
    // Animated LED progress bars / wave inside blue display
    const litBars = 1 + (Math.floor(t * 8) % 4);
    for (let b = 0; b < 4; b++) {
      const bx = sx0 + 3 + b * 4;
      const barCol = b < litBars ? glow : P.b0;
      for (let by = sy0 + 2; by <= sy0 + 5; by++) {
        data[by * size + bx] = barCol;
        data[by * size + bx + 1] = barCol;
      }
    }
    // Tiny pulsing indicator dot below screen
    data[(81 + jy) * size + (cx + jx)] = pulse > 0.45 ? P.b3 : P.b1;
    data[(81 + jy) * size + (cx + jx + 1)] = pulse > 0.45 ? P.b2 : P.b0;

    // Sweet curling white soup steam wisps drifting gracefully from lid vent (y: 14..35)
    for (let s = 0; s < 3; s++) {
      const sp = (t + s / 3) % 1;
      const baseX = cx - 7 + s * 7;
      for (let k = 0; k < 12; k++) {
        const p2 = (sp + (k / 11) * 0.24) % 1;
        const py = Math.round(35 - p2 * 21);
        if (py < 14 || py > 35) continue;
        const px = Math.round(baseX + Math.sin(p2 * TAU * 1.5 + s * 2.0) * 4.5);
        const col = p2 < 0.38 ? P.st2 : p2 < 0.72 ? P.st1 : P.st0;
        const rad = p2 < 0.55 ? 2 : 1;
        for (let oy = -rad; oy <= rad; oy++) {
          for (let ox = -rad; ox <= rad; ox++) {
            if (ox * ox + oy * oy <= rad * rad + 0.4) {
              const tx = px + ox, ty = py + oy;
              if (tx >= 12 && tx < size - 12 && ty >= 14 && ty < 36) data[ty * size + tx] = col;
            }
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return electric_soup_blender_hi;
},
function(){
const mikan_daifuku_half_hi = (() => {
  // みかん丸ごとの断面フルーツ大福　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const P = {
    outD: hex("#3b2832"), outM: hex("#61474d"), outL: hex("#8f7a7a"),
    m0: hex("#a89fa8"), m1: hex("#c9c2c9"), m2: hex("#e2dce0"), m3: hex("#f2edf0"), m4: hex("#fcf9fa"),
    a0: hex("#997a5b"), a1: hex("#bd9f7b"), a2: hex("#d9bf9d"), a3: hex("#edd9bc"), a4: hex("#faf0dc"),
    p0: hex("#d4c8b4"), p1: hex("#ebe1cf"), p2: hex("#fbf6eb"),
    o0: hex("#8a2b0d"), o1: hex("#bd4311"), o2: hex("#e05e12"), o3: hex("#f57c16"),
    o4: hex("#ff9e24"), o5: hex("#ffbf40"), o6: hex("#ffe078"), o7: hex("#fff7cc"),
    sh0: hex("#2d2229"), sh1: hex("#4d3e46")
  };
  const mochiRamp = [P.m0, P.m1, P.m2, P.m3, P.m4];
  const anRamp = [P.a0, P.a1, P.a2, P.a3, P.a4];
  const orangeRamp = [P.o0, P.o1, P.o2, P.o3, P.o4, P.o5, P.o6, P.o7];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const FRAMES = 48;
  const TAU = Math.PI * 2;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  // Build crisp native cross-section sprite on 164x164
  const spriteBuf = new Uint32Array(size * size);
  const spriteOcc = new Uint8Array(size * size);
  const cx = 82, cy = 84;
  const RX = 61, RY = 57;
  const segCount = 9;

  for (let y = 18; y <= 148; y++) {
    for (let x = 14; x <= 150; x++) {
      // Soft pillowy mochi outer silhouette with slight rounded dome bulge
      const dx = (x - cx) / RX;
      const dy = (y - cy) / RY;
      const ang = Math.atan2(dy, dx);
      const bump = 0.022 * Math.sin(ang * 3 + 0.8) + 0.012 * smoothNoise(dx * 5 + 3, dy * 5 + 2);
      const r = Math.hypot(dx, dy) - bump;
      // Extra gentle outer dome peeking along upper-left behind cut face
      const backDx = (x - (cx - 2)) / (RX + 1.5);
      const backDy = (y - (cy - 4)) / (RY + 1.0);
      const rBack = Math.hypot(backDx, backDy) - bump * 0.6;
      if (r > 1.0 && rBack > 1.0) continue;

      const idx = y * size + x;
      spriteOcc[idx] = 1;
      const dither = bayer[y & 3][x & 3] / 16;
      const flour = smoothNoise(x * 0.25, y * 0.25);

      // Rounded back dome edge showing plump 3D daifuku thickness
      if (r > 0.96 && rBack <= 1.0) {
        let bv = clamp(0.66 - dy * 0.30 - dx * 0.22 + (flour - 0.5) * 0.14, 0, 1);
        spriteBuf[idx] = mochiRamp[clamp(Math.floor(bv * 4 + (dither - 0.5) * 0.4), 0, 4)];
        continue;
      }

      // Layer 1: Pillowy dusted-white mochi ring (r: 0.77..1.0)
      if (r > 0.77) {
        const edgeDist = Math.abs(r - 0.88) / 0.12;
        let mv = clamp(0.76 - dy * 0.28 - dx * 0.18 + (1 - edgeDist) * 0.14 + (flour - 0.5) * 0.16, 0, 1);
        if (r > 0.91) mv -= 0.20;
        if (r < 0.80) mv -= 0.20;
        if (flour > 0.78 && dy < 0.25) mv += 0.10; // powdery cornstarch sheen
        spriteBuf[idx] = mochiRamp[clamp(Math.floor(mv * 4 + (dither - 0.5) * 0.38), 0, 4)];
        continue;
      }

      // Layer 2: Creamy beige shiro-an (white bean paste) ring (r: 0.64..0.77)
      if (r > 0.64 + 0.014 * Math.sin(ang * segCount)) {
        const grain = hash2(x, y) * 0.12;
        let av = clamp(0.64 - dy * 0.22 - dx * 0.12 + grain - (r > 0.73 ? 0.16 : 0), 0, 1);
        spriteBuf[idx] = anRamp[clamp(Math.floor(av * 4 + (dither - 0.5) * 0.42), 0, 4)];
        continue;
      }

      // Layer 3: Vivid juicy mandarin orange (mikan) cross-section!
      const mr = r / 0.64;
      // Outer crisp white pith ring
      if (mr > 0.91) {
        spriteBuf[idx] = mr > 0.96 ? P.p0 : dy < 0 ? P.p2 : P.p1;
        continue;
      }
      // Central fluffy star pith core
      const segNorm = ((ang + Math.PI) / TAU) * segCount;
      const segId = Math.floor(segNorm);
      const segFrac = segNorm - segId;
      const distWall = Math.min(segFrac, 1 - segFrac);
      const coreR = 0.12 + 0.03 * Math.cos(segFrac * TAU);
      if (mr < coreR) {
        spriteBuf[idx] = mr < 0.06 ? P.p2 : P.p1;
        continue;
      }
      // Crisp translucent radial pith membranes between wedges
      const wallW = clamp(0.055 / Math.max(0.24, mr), 0.03, 0.16);
      if (distWall < wallW) {
        spriteBuf[idx] = distWall < wallW * 0.45 ? P.p2 : P.p1;
        continue;
      }

      // Plump glistening orange juice vesicles inside each wedge!
      const vesR = Math.sin(mr * 26 + segId * 1.7 + smoothNoise(x * 0.3, y * 0.3) * 2.2);
      const vesA = Math.cos((segFrac - 0.5) * 22 + mr * 3.5);
      const vesicle = (vesR * 0.5 + 0.5) * (vesA * 0.5 + 0.5);
      const edgeDepth = Math.min(1, (distWall - wallW) * 5.2);
      let ov = 0.34 + 0.30 * edgeDepth + 0.28 * vesicle - mr * 0.12 - dy * 0.10;
      if (vesicle > 0.72 && (dx + dy < 0.4)) ov += 0.20; // crisp wet juice highlight
      if (vesicle < 0.18) ov -= 0.18;
      if (mr > 0.84) ov -= 0.15;
      spriteBuf[idx] = orangeRamp[clamp(Math.floor(ov * (orangeRamp.length - 1) + (dither - 0.5) * 0.42), 0, orangeRamp.length - 1)];
    }
  }

  // Selective tinted outline
  const baseOut = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (spriteOcc[i]) {
        baseOut[i] = spriteBuf[i];
        continue;
      }
      if (spriteOcc[i - 1] || spriteOcc[i + 1] || spriteOcc[i - size] || spriteOcc[i + size]) {
        baseOut[i] = y > 106 ? P.outD : y < 56 ? P.outL : P.outM;
      }
    }
  }
  for (let y = 2; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (!baseOut[i] && y > 118 && spriteOcc[i - size] && !spriteOcc[i + size]) baseOut[i] = P.outD;
    }
  }

  // Soft warm plum-taupe contact shadow
  const shBuf = new Uint32Array(size * size);
  for (let y = 136; y <= 146; y++) {
    for (let x = 34; x <= 130; x++) {
      const dx = (x - cx) / 48, dy = (y - 141) / 4.8;
      const d2 = dx * dx + dy * dy;
      if (d2 <= 1) shBuf[y * size + x] = d2 < 0.65 ? P.sh0 : ((x + y) % 2 === 0 ? P.sh1 : 0);
    }
  }

  // Sparkling dew twinkle points inside mikan wedges
  const glints = [
    { x: 66, y: 69, p: 0.00 },
    { x: 96, y: 74, p: 0.25 },
    { x: 82, y: 102, p: 0.50 },
    { x: 68, y: 92, p: 0.72 },
    { x: 95, y: 95, p: 0.14 }
  ];

  return function(frame = 0) {
    data.set(shBuf);
    const f = ((frame % FRAMES) + FRAMES) % FRAMES;
    const t = f / FRAMES;
    // Soft squishy mochi jelly-bounce keeping bottom anchored near shadow
    const sq = Math.sin(t * TAU * 2) * 0.032;
    const sxScale = 1 + sq;
    const syScale = 1 - sq;
    const anchorY = 140;

    for (let y = 14; y < size - 14; y++) {
      const sy = Math.round(anchorY + (y - anchorY) / syScale);
      if (sy < 0 || sy >= size) continue;
      for (let x = 8; x < size - 8; x++) {
        const sx = Math.round(cx + (x - cx) / sxScale);
        if (sx < 0 || sx >= size) continue;
        const c = baseOut[sy * size + sx];
        if (c) data[y * size + x] = c;
      }
    }

    // Glistening citrus vesicle sparkle glints
    for (let g = 0; g < glints.length; g++) {
      const gl = glints[g];
      const wave = Math.sin((t + gl.p) * TAU * 2);
      if (wave < 0.45) continue;
      const gx = Math.round(cx + (gl.x - cx) * sxScale);
      const gy = Math.round(anchorY + (gl.y - anchorY) * syScale);
      data[gy * size + gx] = P.o7;
      if (wave > 0.78) {
        data[(gy - 1) * size + gx] = P.o6;
        data[(gy + 1) * size + gx] = P.o6;
        data[gy * size + (gx - 1)] = P.o6;
        data[gy * size + (gx + 1)] = P.o6;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return mikan_daifuku_half_hi;
}
]);
